// Partial MIT derivative; see README. Integrate tick manually with other world code.
globalThis.Schedules = []
const CSCH_MAX_QUEUE = 10000
csch = {
  schedule(task) {
    if (typeof task !== 'function') throw new TypeError('Task must be a function')
    if (Schedules.length >= CSCH_MAX_QUEUE) throw new RangeError('Task queue is full')
    Schedules.push([0, task])
  },
  scheduleLoop(times, task) {
    if (typeof task !== 'function') throw new TypeError('Task must be a function')
    if (!Number.isSafeInteger(times) || times < 0 || times > CSCH_MAX_QUEUE - Schedules.length) throw new RangeError('Invalid loop count or task queue full')
    for (let i = 0; i < times; i++) Schedules.push([1, task, i])
  },
  millis: 0,
  pause: 30
}

function tick() {
  if (!Number.isSafeInteger(csch.pause) || csch.pause <= 0) return
  // Preserve normal accumulated-count behavior until integer precision is exhausted.
  if (!Number.isSafeInteger(csch.millis) || csch.millis < 0 || csch.millis >= Number.MAX_SAFE_INTEGER) csch.millis = 0
  if (++csch.millis % csch.pause !== 0) return
  if (Schedules.length === 0) return
  const curTask = Schedules.shift()
  try {
    switch (curTask[0]) {
      case 0: curTask[1](); break
      case 1: curTask[1](curTask[2]); break
    }
  } catch (error) {
    try { api.log('Scheduled task failed') } catch {}
  }
}
