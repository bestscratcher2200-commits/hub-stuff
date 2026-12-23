// Based on stp v2 by Ocelote, CC0. See README for timing and global limitations.
//stp (v2) - simple timeouts polyfill - set and clear timeouts and intervals
//made by Ocelote - licensable under CC0 - public domain - no credit required
//setTimeout and cousins work seamlessly

//explicitly using globalThis to make it behave correctly in strict mode :D
globalThis.setTimeout = (cb,ms,...args) => {
    if(typeof cb==="string"){
        let s = cb
        cb=()=>(0,eval)(s)
    }
    let ticks = ms/50 >>> 0 //tick runs every 50ms
    // A callback appended to the currently draining bucket would be discarded.
    let usetick = setTimeout.c+(setTimeout.processing ? Math.max(ticks,1) : ticks)
    setTimeout.d[usetick] ||= []
    let usespot = setTimeout.d[usetick]
    usespot[usespot.length] = [()=>cb(...args),setTimeout.i] //using instead of push for interruption-proofness
    setTimeout.r[setTimeout.i] = [usespot,usespot.length-1]
    return setTimeout.i++
}
globalThis.clearTimeout = id => {
    let arr = setTimeout.r[id]
    if(!arr) return //does nothing if invalid id
    let spot = arr[0]
    let idx = arr[1]
    delete spot[idx] //make the forEach not iterate over it
    delete setTimeout.r[id]
}
globalThis.setInterval = (cb,ms,...args) => {
    if(typeof cb==="string"){
        let s = cb
        cb=()=>(0,eval)(s)
    }
    let ticks = ms/50 >>> 0
    ticks = ticks > 1 ? ticks : 1 //ensure it's at least 1 to prevent infinite loops
    let usetick = setTimeout.c+ticks
    setTimeout.d[usetick] ||= []
    let usespot = setTimeout.d[usetick]
    usespot[usespot.length] = [()=>cb(...args),setTimeout.i,ticks] //the only difference from setTimeout
    setTimeout.r[setTimeout.i] = [usespot,usespot.length-1]
    return setTimeout.i++
}
globalThis.clearInterval = id => { //using this so == and === comparison returns false
    clearTimeout(id)
}
globalThis.setImmediate = (cb,...args) => {
    return setTimeout(cb,0,...args)
}
globalThis.clearImmediate = id => {
    clearTimeout(id)
}
globalThis.queueMicroTask = cb => {
    if (typeof cb !== "function") throw new TypeError("Expected a callback")
    setTimeout(cb,0)
}
setTimeout.d = {} //dictionary of timers
setTimeout.r = {} //reverse dictionary of timers for clearing
setTimeout.q = {}
{
    let desiredTps = 20
    let changeRate = 0.001
    let desiredMs = 1000/desiredTps
    let actualMs = desiredMs
    let crComp = 1-changeRate
    let last = Date.now()
    setTimeout.t = () => {
        let now = Date.now()
        let diff = now - last
        actualMs += diff * changeRate
        last = now
        while(actualMs>=desiredMs){ //if tick is not 50ms, COMPENSATE
            last = now
            actualMs *= crComp
            //using forEach because it only iterates over non-empty slots by default
            let spot = setTimeout.d[setTimeout.c]
            if(!spot) return setTimeout.c++
            setTimeout.processing = true
            try { spot.forEach((arr,i)=>{
                let cb = arr[0]
                let id = arr[1]
                try{
                    cb()
                }catch(e){
                    try { if (typeof api !== "undefined" && typeof api.log === "function") api.log((arr[2]?"Interval error: ":"Timeout error: ")+String(e)) } catch (ignored) {}
                }
                if(arr[2]&&setTimeout.d[setTimeout.c][i]){
                    //if it's a interval, reschedule it for later, unless of course, it got deleted
                    let ticks = arr[2]
                    let usetick = setTimeout.c+ticks
                    setTimeout.d[usetick] ||= []
                    let usespot = setTimeout.d[usetick]
                    usespot[usespot.length] = [cb,id,ticks]
                    setTimeout.r[id]=[usespot,usespot.length-1]
                } else {
                    delete setTimeout.r[id]
                }
                delete spot[i]
            }) } finally { setTimeout.processing = false }
            delete setTimeout.d[setTimeout.c]
            setTimeout.c++
        }
    }
}
setTimeout.processing = false
setTimeout.c = 0 //current tick
setTimeout.i = 0 //id to be used next

