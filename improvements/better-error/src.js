let BetterError = class {
  constructor(){
    this.store = void 0
    this.hasError = false
    this.isRun = false
    this.src = void 0
    this.offset = 3
  }
  getErr(err) {
    if (!err || typeof err.stack !== "string") return []
    return err.stack.split("\n").map(line => line.trim().replace(/^at\s+/, "").replace(/\s+/g, " "))
  }
  getLines(err, src){
    let lineCount = src.split("\n").length
    let seen = new Set()
    return this.getErr(err)
      .map(line => {
        let match = line.match(/:(\d+)(?::\d+)?\)?$/);
        return match ? Number(match[1]) - this.offset : void 0;
      })
      .filter(n => {
        if(n === null || n === undefined || n < 0 || n >= lineCount) return false
        if(seen.has(n)) return false
        seen.add(n)
        return true
      })
  }
  renderFrame(src, line, ctx){
    let start = Math.max(line - ctx, 0)
    let end = Math.min(line + ctx + 1, src.split("\n").length)
    let list = src.split("\n").slice(start, end).map(e => "    |   | " + e)
    let errorIndex = line - start
    if(list[errorIndex]){
      list[errorIndex] = "    |>| " + list[errorIndex].slice(10)
    }
    return list
  }
  try(src,kvArgs={}){
    this.isRun = true
    this.src = "//BE_START\n"+src+"\n//BE_END"
    this.store = void 0
    this.hasError = false
    try{
      Function(...Object.keys(kvArgs),this.src)(...Object.values(kvArgs));
    }catch(e){
      if(!this.isRun){return;}
      this.store = e
      this.hasError = true
    }
    this.isRun = false
  }
  throw(){
    if(!this.hasError){return;}
    if (this.store !== null && (typeof this.store === "object" || typeof this.store === "function")) {
      try {
        if(!this.store._beChain) this.store._beChain = []
        this.store._beChain.push({src: this.src})
      } catch (e) {}
    }
    throw this.store
  }
  catch(){
    if(!this.hasError){return [];}
    return this.getLines(this.store, this.src, this.offset)
  }
  find(num=0, ctx=1){
    if(!this.hasError){return "";}
    let line = this.catch()[num]
    if(line === void 0){return "";}
    let list = this.renderFrame(this.src, line, ctx)
    return "\n" + list.join("\n") + "\n"
  }
  log(ctx=1, size=Infinity){
    // Do not broadcast source code or error details when no explicit recipient exists.
    const logMessage = typeof myId !== "undefined" && myId != null && typeof api !== "undefined" && typeof api.sendMessage === "function"
      ? (...args) => api.sendMessage(myId, ...args) : () => {}
    if(!this.hasError){logMessage("0 Errors Found", {color:"lime"}); return "0 Errors Found";}
    let e = this.store
    let name = e != null && typeof e.name === "string" ? e.name : "Thrown value"
    let message = e != null && typeof e.message === "string" ? e.message : String(e)
    let stack = e != null && typeof e.stack === "string" ? e.stack : ""
    let str = name + ": " + message + (stack ? "\n" + stack : "") + "\n"
    let frames = e != null && Array.isArray(e._beChain) ? [...e._beChain] : []
    frames.push({src: this.src})
    frames.slice(0, size).forEach((frame, fi) => {
      let lines = this.getLines(e, frame.src)
      let label = fi === 0 ? "Error" : "Rethrown"
      lines.forEach(line => {
        let list = this.renderFrame(frame.src, line, ctx)
        str += label + " on Line " + line + " (<input>:" + (line + this.offset) + "): \n" + list.join("\n") + "\n"
      })
    })
    str += "End of Log"
    logMessage(str, {color:"red"})
    return str
  }
}

globalThis.BE = new class {
  constructor(){
    this.stack = []
    this.last = new BetterError()
  }
  get get(){
    return this.stack.length
      ? this.stack[this.stack.length - 1]
      : this.last
  }
  try(src,arg){
    let instance = new BetterError()
    this.stack.push(instance)
    instance.try(src,arg)
    this.stack.pop()
    this.last = instance
  }
  log(ctx=1, size=Infinity){ return this.last.log(ctx, size) }
  throw(){ this.last.throw() }
  get store(){ return this.last.store }
  get src(){ return this.last.src }
}
