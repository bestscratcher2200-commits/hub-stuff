const VALUE = Symbol('value')

function createLedger() {
  const root = { [VALUE]: null }
  const nodes = [root]
  return { nodes, root }
}

function _createNode(ledger, value) {
  const node = { [VALUE]: value }
  ledger.nodes.push(node)
  return node
}

function createCtx(ledger, recorder) {
  return {
    get root() { return ledger.root },
    node(value) {
      recorder.record('node', null, null, value)
      return _createNode(ledger, value)
    },
    get(node, key) {
      recorder.record('get', node, key, undefined)
      return node[key]
    },
    set(node, key, value) {
      recorder.record('set', node, key, value)
      node[key] = value
    },
    delete(node, key) {
      recorder.record('delete', node, key, undefined)
      delete node[key]
    }
  }
}

function createBenchmark(costFn) {
  // Nested runs have independent counters. Restore the outer recorder after
  // the inner operation, including when the inner operation throws.
  let current = null
  const recorder = {
    record(type, node, key, value) {
      const frame = current
      if (!frame) return
      if (type === 'get')    frame.counters.gets++
      if (type === 'set')    frame.counters.sets++
      if (type === 'delete') frame.counters.deletes++
      if (type === 'node')   frame.counters.nodes++
      if (costFn) costFn(type, node, key, value, frame.counters)
      if (frame.log) frame.log.push({ type, key, value, timestamp: frame.log.length })
    }
  }

  return {
    _recorder: recorder,
    run(operation, ...args) {
      let options = {}
      if (args.length > 0 && typeof args[args.length - 1] === 'object' && args[args.length - 1]?._dsOptions) {
        options = args.pop()
      }
      const frame = { counters: { gets: 0, sets: 0, deletes: 0, nodes: 0 }, log: options.debug ? [] : null }
      const previous = current
      current = frame
      let returnValue
      try { returnValue = operation(...args) }
      finally { current = previous }
      const report = { ...frame.counters }
      if (frame.log) report.log = frame.log.slice()
      if (options.returnValue) report.returnValue = returnValue
      return report
    }
  }
}

function runOptions(opts = {}) {
  return { ...opts, _dsOptions: true }
}

function createStructure(costFn) {
  const ledger = createLedger()
  const benchmark = createBenchmark(costFn)
  const ctx = createCtx(ledger, benchmark._recorder)
  const _run = benchmark.run.bind(benchmark)
  benchmark.run = (operation, ...args) => _run((...a) => operation(ctx, ...a), ...args)
  return { ctx, benchmark, ledger }
}

const DS = { VALUE, createStructure, runOptions }
