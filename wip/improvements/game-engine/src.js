/* @__NO_SIDE_EFFECTS__ */
function Pure(fn) {
    return fn()
}

let BGE = function(opts){
    BGE.opts = opts

    let require = BGE.FS()

    require("BGE/setup/index");

    require("index")

    console.log("DONE")
}

BGE.FS=()=>{
    let files = BGE.FS._files
    let cache = new Map();

    function resolve(id = "", base = []) {
        let parts = id.split("/");
        let path = parts[0] === "." || parts[0] === ".."
            ? [...base]
            : [];

        for (let part of parts) {
            if (!part || part === ".") continue;

            if (part === "..") {
                path.pop();
                continue;
            }

            path.push(part);
        }

        let current = files;

        for (let part of path) {
            current = current?.[part];

            if (current === undefined) {
                throw new Error(`Cannot find module '${id}'`);
            }
        }

        if (typeof current !== "function") {
            throw new Error(`'${id}' is not a module`);
        }

        return {
            factory: current,
            directory: path.slice(0, -1)
        };
    }

    function pack(factory, require) {
        let module = {
            id: factory.name,
            exports: {},
            loaded: false,
            evaluating: false,
            require
        };

        return module
    }

    function init(factory, require) {
        let module = cache.get(factory);

        if (!module) {
            module = pack(factory, require);
            cache.set(factory, module);
        }

        return module;
    }

    function exec(factory, require) {
        let module = init(factory, require);

        if (module.loaded || module.evaluating) {
            return module.exports;
        }

        module.evaluating = true;

        try {
            let result = factory({
                module,
                get exports() {
                    return module.exports;
                },
                require: module.require
            });

            if (result !== undefined) {
                module.exports = result;
            }

            module.loaded = true;
        } catch (error) {
            cache.delete(factory);
            throw error;
        } finally {
            module.evaluating = false;
        }

        return module.exports;
    }

    function create(base = []) {
        return Object.assign(function (id) {
            let { factory, directory } = resolve(id, base);

            return exec(factory, create(directory));
        }, {
            resolve(id) {
                return resolve(id, base).factory;
            },

            load(id) {
                let { factory, directory } = resolve(id, base);

                return init(factory, create(directory));
            },

            esm(exports, def) {
                for (let key of Reflect.ownKeys(def)) {
                    Object.defineProperty(exports, key, {
                        enumerable: true,
                        get: () => def[key]
                    });
                }

                return exports;
            },

            cjs(module, value) {
                module.exports = value;
                return value;
            },

            get cache() {
                return cache;
            }
        });
    }

    let require = create()

    return require
}

BGE.FS._files = {
    "index"({require}){
        require("override/index")
        require("polyfill/index")
        require("async/index")
    },
    "BGE":{
        "setup":{
            "index"({require}){
                require("./settings")
            },
            "settings"(){
                let opts = BGE.opts
                let settings = {}

                ;([
                    {
                        engine: {
                            name: settings.engine.name = Object.isFrozen(Object)?"ses":"quickjs",
                            scope: settings.engine.scope,
                        } = {},
                        debug: {
                            enabled: settings.debug.enabled = false,
                            verbose: settings.debug.verbose = false
                        } = {}
                    } = {}
                ] = [
                    {
                        compile: settings.compile = [],
                        engine: settings.engine = {},
                        debug: settings.debug = {}
                    } = {}
                ] = [opts]);

                BGE.settings = settings
            }
        },
        "index"({require}){
            
        }
    },
    "async":{
        "index"({require}){
            globalThis.GeneratorFunction = function*(){}.constructor
            globalThis.Generator = function*(){}().constructor

            globalThis.TS = new (class TaskScheduler {
                tasks = {
                    0: {
                        data: null,
                        next: 0, 
                        prev: 0 
                    }
                }
                cursor = 0
                nextId = 1

                #run(gen, ...params){
                    if(typeof gen === "function"){gen = gen(...params)}
                    if(gen.constructor !== Generator){gen = function*(A){return A}(gen)}
                    return gen
                }

                add(gen, ...params) {
                    gen = this.#run(gen, ...params)
                    let id = this.nextId++
                    let next = this.tasks[this.cursor].next
                    this.tasks[id] = {
                        data: gen,
                        next: next,
                        prev: this.cursor
                    }
                    this.tasks[this.cursor].next = id
                    this.tasks[next].prev = id
                    return id
                }

                del(id) {
                    if (id === 0) return false
                    let task = this.tasks[id]
                    if (!task) return false
                    this.tasks[task.prev].next = task.next
                    this.tasks[task.next].prev = task.prev
                    if (this.cursor === id) this.cursor = task.prev
                    delete this.tasks[id]
                    return true
                }

                tick() {
                    while(1){
                        let id = this.tasks[this.cursor].next
                        this.cursor = id
                        if (id === 0) return
                        let task = this.tasks[id]
                        let result = task.data.next()
                        if (result.done) this.del(id)
                    }
                }
            })

            require("./promise")
            require("./timing")
        },
        "promise"(){
            globalThis.queueMicrotask=(()=>{
                let tasks = []
                
                TS.add(function*(){
                    while(1){
                        const batch = tasks
                        tasks = [] // Keep tasks queued by callbacks for the next scheduler pass.
                        for (const task of batch) {
                            try { task() } catch (error) {
                                try { if (typeof api !== "undefined" && typeof api.log === "function") api.log("queueMicrotask callback failed: " + error) } catch (ignored) {}
                            }
                        }
                        yield
                    }
                }())

                return (callback)=>{
                    if (typeof callback !== "function") throw new TypeError("queueMicrotask requires a function")
                    tasks.push(callback)
                }
            })();

            globalThis.Promise = class {
                #state = void 0
                #value = void 0
                #handlers = []
                #done = false

                constructor(callback){
                    /**
                     * void  = Suspended
                     * true  = fufilled
                     * false = rejected
                     */

                    let scheduled = false;

                    let schedule = () => {
                        if (scheduled) return;
                        scheduled = true;

                        TS.add(() => {
                            scheduled = false;
                            runHandler();
                        });
                    };

                    let runHandler =()=> {
                        let handlers = this.#handlers.splice(0);

                        handlers.map(h=>{
                            let onRes = typeof h.onRes === "function"
                                ? h.onRes
                                : v => v;

                            let onRej = typeof h.onRej === "function"
                                ? h.onRej
                                : e => { throw e };

                            try {
                                let result = this.#state
                                    ? onRes(this.#value)
                                    : onRej(this.#value);

                                h.res(result);
                            } catch (e) {
                                h.rej(e);
                            }
                        })
                    }

                    let settle = (state, value) => {
                        if (this.#state !== void 0) return;

                        this.#state = state;
                        this.#value = value;
                        schedule();
                    };

                    let resolveValue = value => {
                        if (value instanceof Promise) {return void value.then(resolveValue, reason => settle(false, reason))}

                        settle(true, value);
                    };

                    let resolve = value => {
                        if (this.#done) return;
                        this.#done = true;
                        resolveValue(value);
                    };

                    let reject = reason => {
                        if (this.#done) return;
                        this.#done = true;
                        settle(false, reason);
                    };

                    try { callback(resolve, reject) }
                    catch (e) { reject(e) }

                    this.then=(onRes=(v=>v), onRej=(e=>{throw e}))=>{
                        return new Promise((res, rej)=>{ 
                            this.#handlers.push({
                                res, rej,
                                onRes, onRej
                            })
                            if(this.#state !== void 0){ schedule() }
                        })
                    }
                }
                catch(onRej){
                    return this.then(void 0, onRej)
                }
                finally(onFin) {
                    return this.then(
                        value => Promise.resolve(onFin?.()).then(() => value),
                        reason => Promise.resolve(onFin?.()).then(() => {throw reason})
                    );
                }

                static resolve(v){ return v instanceof Promise ? v : new Promise((r, _) => r(v)) }
                static reject(v) { return new Promise((_, r) => r(v)) }
                static all(promises){
                    return new Promise((res, rej)=>{
                        let results = []
                        let pending = promises.length
                        if (!pending) { return res(results) }
                        promises.map((p,i)=>{
                            Promise.resolve(p).then(v=>{ results[i] = v; if(--pending === 0){ res(results) } }, rej)
                        })
                    })
                }
                static any(promises){
                    return new Promise((res, rej)=>{
                        let results = []
                        let pending = promises.length
                        if (!pending) { return rej(new AggregateError(results)) }
                        promises.map((p,i)=>{
                            Promise.resolve(p).then(res, v=>{ results[i] = v; if(--pending === 0){ rej(new AggregateError(results)) } })
                        })
                    })
                }
                static allKeyed(obj){
                    return new Promise((res, rej)=>{
                        let results = {}
                        let keys = Object.keys(obj)
                        let pending = keys.length
                        if (!pending) { return res(results) }
                        keys.map((key)=>{
                            Promise.resolve(obj[key]).then(v=>{ Object.defineProperty(results, key, {value:v, writable:true, enumerable:true, configurable:true}); if(--pending === 0){ res(results) } }, rej)
                        })
                    })
                }
                static race(promises){
                    return new Promise((res, rej)=>{
                        promises.map(p=>Promise.resolve(p).then(res, rej))
                    })
                }
                static withResolvers(){
                    let resolve, reject;
                    let promise = new Promise((res, rej) => {
                        resolve = res;
                        reject = rej;
                    });
                    return {resolve, reject, promise}
                }

                *[Symbol.iterator]() {
                    while (this.#state === void 0) yield
                    if (this.#state){return this.#value}
                    else{throw this.#value}
                }
            }

            globalThis.ASYNC = function(genFn){
                let fn = (...args)=>new Promise((res,rej)=>{
                    TS.add(function*(){
                        try{
                            res(yield* genFn(...args))
                        }catch(e){
                            rej(e)
                        }
                    }())
                })
                Reflect.ownKeys(genFn).map(e=>Object.defineProperty(fn,e,{
                    value:genFn[e]
                }))
                fn.__proto__ = genFn.__proto__
                return fn
            }
        },
        "timing"(){
            globalThis.sleep = function (ms) {
                return (function* () {
                    let start = Date.now()
                    while (Date.now() - start < ms) yield
                })()
            }

            globalThis.setTimeout = function (fn, delay, ...params) {
                return TS.add((function* () {
                    yield* sleep(delay)
                    fn(...params)
                })())
            }

            globalThis.setInterval = function (fn, delay, ...params) {
                return TS.add((function* () {
                    while (true) {
                        yield* sleep(delay)
                        fn(...params)
                    }
                })())
            }

            globalThis.clearTimeout = function (id) { TS.del(id) }

            globalThis.clearInterval = function (id) { TS.del(id) }
        }
    },
    "override":{
        "index"({require}){
            require("./compile/index")
            require("./globalthis")
        },
        "compile":{
            "index"({require}){
                require(`./${BGE.settings.name}`)
            },
            "esbuild"(){
                globalThis.ESBUILD=Object.assign(
                    ()=>{
                        Reflect.ownKeys(ESBUILD)
                            .filter(e=>String(e).match("__"))
                            .map(e=>globalThis[e] = ESBUILD[e])
                    },
                    {
                        __create: Object.create,
                        __freeze: Object.freeze,
                        __defProp: Object.defineProperty,
                        __defProps: Object.defineProperties,
                        __getOwnPropDesc: Object.getOwnPropertyDescriptor,
                        __getOwnPropDescs: Object.getOwnPropertyDescriptors,
                        __getOwnPropNames: Object.getOwnPropertyNames,
                        __getOwnPropSymbols: Object.getOwnPropertySymbols,
                        __getProtoOf: Object.getPrototypeOf,
                        __hasOwnProp: Object.prototype.hasOwnProperty,
                        __propIsEnum: Object.prototype.propertyIsEnumerable,
                        __reflectGet: Reflect.get,
                        __reflectSet: Reflect.set,

                        __knownSymbol: (name, symbol) => (symbol = Symbol[name]) ? symbol : Symbol.for('Symbol.' + name),
                        __typeError: msg => { throw TypeError(msg) },

                        __pow: Math.pow,

                        __defNormalProp: (obj, key, value) => key in obj
                            ? __defProp(obj, key, {enumerable: true, configurable: true, writable: true, value})
                            : obj[key] = value,

                        __spreadValues: (a, b) => {
                            for (var prop in b ||= {})
                                if (__hasOwnProp.call(b, prop))
                                    __defNormalProp(a, prop, b[prop])
                            if (__getOwnPropSymbols)

                                for (var prop of __getOwnPropSymbols(b)) {

                                    if (__propIsEnum.call(b, prop))
                                        __defNormalProp(a, prop, b[prop])
                                }
                            return a
                        },
                        __spreadProps: (a, b) => __defProps(a, __getOwnPropDescs(b)),

                        __name: (target, value) => __defProp(target, 'name', { value, configurable: true }),

                        __require:
                            /* @__PURE__ */ (x =>
                                typeof require !== 'undefined' ? require :
                                typeof Proxy !== 'undefined' ? new Proxy(x, {
                                    get: (a, b) => (typeof require !== 'undefined' ? require : a)[b]
                                }) : x
                            )(function(x) {
                                if (typeof require !== 'undefined') return require.apply(this, arguments)
                                throw Error('Dynamic require of "' + x + '" is not supported')
                            }),

                        __glob: map => path => {
                            var fn = map[path]
                            if (fn) return fn()
                            throw new Error('Module not found in bundle: ' + path)
                        },

                        __restKey: key => typeof key === 'symbol' ? key : key + '',
                        __objRest: (source, exclude) => {
                            var target = {}
                            for (var prop in source)
                                if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
                                    target[prop] = source[prop]
                            if (source != null && __getOwnPropSymbols)

                                for (var prop of __getOwnPropSymbols(source)) {

                                    if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
                                        target[prop] = source[prop]
                                }
                            return target
                        },

                        __esm: (fn, res, err) => function __init() {
                            if (err) throw err[0]
                            try {
                                return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res
                            } catch (e) {
                                throw err = [e], e
                            }
                        },
                        __esmMin: (fn, res, err) => () => {
                            if (err) throw err[0]
                            try {
                                return fn && (res = fn(fn = 0)), res
                            } catch (e) {
                                throw err = [e], e
                            }
                        },

                        __commonJS: (cb, mod) => function __require() {
                            try {
                                return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports
                            } catch (e) {
                                throw mod = 0, e
                            }
                        },
                        __commonJSMin: (cb, mod) => () => {
                            try {
                                return mod || cb((mod = { exports: {} }).exports, mod), mod.exports
                            } catch (e) {
                                throw mod = 0, e
                            }
                        },

                        __export: (target, all) => {
                            for (var name in all)
                                __defProp(target, name, { get: all[name], enumerable: true })
                        },

                        __copyProps: (to, from, except, desc) => {
                            if (from && typeof from === 'object' || typeof from === 'function')

                                for (let key of __getOwnPropNames(from))
                                    if (!__hasOwnProp.call(to, key) && key !== except)
                                        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable })

                            return to
                        },

                        __reExport: (target, mod, secondTarget) => (
                            __copyProps(target, mod, 'default'),
                            secondTarget && __copyProps(secondTarget, mod, 'default')
                        ),

                        __toESM: (mod, isNodeMode, target) => (
                            target = mod != null ? __create(__getProtoOf(mod)) : {},
                            __copyProps(
                                isNodeMode || !mod || !mod.__esModule
                                    ? __defProp(target, 'default', { value: mod, enumerable: true })
                                    : target,
                                mod)
                        ),

                        __toCommonJS: mod => __copyProps(__defProp({}, '__esModule', { value: true }), mod),

                        __decorateClass: (decorators, target, key, kind) => {
                            var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target
                            for (var i = decorators.length - 1, decorator; i >= 0; i--)
                                if (decorator = decorators[i])
                                    result = (kind ? decorator(target, key, result) : decorator(result)) || result
                            if (kind && result) __defProp(target, key, result)
                            return result
                        },
                        __decorateParam: (index, decorator) => (target, key) => decorator(target, key, index),

                        __decoratorStart: base => [, , , __create(base?.[__knownSymbol('metadata')] ?? null)],
                        __decoratorStrings: ['class', 'method', 'getter', 'setter', 'accessor', 'field', 'value', 'get', 'set'],
                        __expectFn: fn => fn !== void 0 && typeof fn !== 'function' ? __typeError('Function expected') : fn,
                        __decoratorContext: (kind, name, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name, metadata, addInitializer: fn =>
                            done._ ? __typeError('Already initialized') : fns.push(__expectFn(fn || null)) }),
                        __decoratorMetadata: (array, target) => __defNormalProp(target, __knownSymbol('metadata'), array[3]),
                        __runInitializers: (array, flags, self, value) => {
                            for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value)
                            return value
                        },
                        __decorateElement: (array, flags, name, decorators, target, extra) => {
                            var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16)
                            var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5]
                            var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = [])
                            var desc = k && (
                                !p && !s && (target = target.prototype),
                                k < 5 && (k > 3 || !p) &&
                            __getOwnPropDesc(k < 4 ? target : { get [name]() { return __privateGet(this, extra) }, set [name](x) { return __privateSet(this, extra, x) } }, name)
                            )
                            k ? p && k < 4 && __name(extra, (k > 2 ? 'set ' : k > 1 ? 'get ' : '') + name) : __name(target, name)

                            for (var i = decorators.length - 1; i >= 0; i--) {
                                ctx = __decoratorContext(k, name, done = {}, array[3], extraInitializers)

                                if (k) {
                                    ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? x => __privateIn(target, x) : x => name in x }
                                    if (k ^ 3) access.get = p ? x => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : x => x[name]
                                    if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name] = y
                                }

                                it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1

                                if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it)
                                else if (typeof it !== 'object' || it === null) __typeError('Object expected')
                                else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn)
                            }

                            return k || __decoratorMetadata(array, target),
                                desc && __defProp(target, name, desc),
                                p ? k ^ 4 ? extra : desc : target
                        },

                        __publicField: (obj, key, value) => (
                            __defNormalProp(obj, typeof key !== 'symbol' ? key + '' : key, value)
                        ),
                        __accessCheck: (obj, member, msg) => (
                            member.has(obj) || __typeError('Cannot ' + msg)
                        ),
                        __privateIn: (member, obj) => (
                            Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') :
                            member.has(obj)
                        ),
                        __privateGet: (obj, member, getter) => (
                            __accessCheck(obj, member, 'read from private field'),
                            getter ? getter.call(obj) : member.get(obj)
                        ),
                        __privateAdd: (obj, member, value) => (
                            member.has(obj) ? __typeError('Cannot add the same private member more than once') :
                            member instanceof WeakSet ? member.add(obj) : member.set(obj, value)
                        ),
                        __privateSet: (obj, member, value, setter) => (
                            __accessCheck(obj, member, 'write to private field'),
                            setter ? setter.call(obj, value) : member.set(obj, value),
                            value
                        ),
                        __privateMethod: (obj, member, method) => (
                            __accessCheck(obj, member, 'access private method'),
                            method
                        ),
                        __earlyAccess: (name) => {
                            throw ReferenceError('Cannot access "' + name + '" before initialization')
                        },

                        __privateWrapper: (obj, member, setter, getter) => ({
                            set _(value) { __privateSet(obj, member, value, setter) },
                            get _() { return __privateGet(obj, member, getter) },
                        }),

                        __superGet: (cls, obj, key) => __reflectGet(__getProtoOf(cls), key, obj),
                        __superSet: (cls, obj, key, val) => (__reflectSet(__getProtoOf(cls), key, val, obj), val),

                        __superWrapper: (cls, obj, key) => ({
                            get _() { return __superGet(cls, obj, key) },
                            set _(val) { __superSet(cls, obj, key, val) },
                        }),

                        __template: (cooked, raw) => __freeze(__defProp(cooked, 'raw', { value: __freeze(raw || cooked.slice()) })),

                        __async: (__this, __arguments, generator) => {
                            return new Promise((resolve, reject) => {
                                var fulfilled = value => {
                                    try {
                                        step(generator.next(value))
                                    } catch (e) {
                                        reject(e)
                                    }
                                }
                                var rejected = value => {
                                    try {
                                        step(generator.throw(value))
                                    } catch (e) {
                                        reject(e)
                                    }
                                }
                                var step = x => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected)
                                step((generator = generator.apply(__this, __arguments)).next())
                            })
                        },

                        __await: function (promise, isYieldStar) {
                            this[0] = promise
                            this[1] = isYieldStar
                        },
                        __asyncGenerator: (__this, __arguments, generator) => {
                            var resume = (k, v, yes, no) => {
                                try {
                                    var x = generator[k](v), isAwait = (v = x.value) instanceof __await, done = x.done
                                    Promise.resolve(isAwait ? v[0] : v)
                                        .then(y => isAwait
                                            ? resume(k === 'return' ? k : 'next', v[1] ? { done: y.done, value: y.value } : y, yes, no)
                                            : yes({ value: y, done }))
                                        .catch(e => resume('throw', e, yes, no))
                                } catch (e) {
                                    no(e)
                                }
                            }, method = (k, call, wait, clear) => it[k] = x => (
                                call = new Promise((yes, no, run) => (
                                    run = () => resume(k, x, yes, no),
                                    q ? q.then(run) : run())),
                                clear = () => q === wait && (q = 0),
                                q = wait = call.then(clear, clear),
                                call
                            ), q, it = {}
                            return generator = generator.apply(__this, __arguments),
                                it[__knownSymbol('asyncIterator')] = () => it,
                                method('next'),
                                method('throw'),
                                method('return'),
                                it
                        },
                        __yieldStar: value => {
                            var obj = value[__knownSymbol('asyncIterator')], isAwait = false, method, it = {}
                            if (obj == null) {
                                obj = value[__knownSymbol('iterator')]()
                                method = k => it[k] = x => obj[k](x)
                            } else {
                                obj = obj.call(value)
                                method = k => it[k] = v => {
                                    if (isAwait) {
                                        isAwait = false
                                        if (k === 'throw') throw v
                                        return v
                                    }
                                    isAwait = true
                                    return {
                                        done: false,
                                        value: new __await(new Promise(resolve => {
                                            var x = obj[k](v)
                                            if (!(x instanceof Object)) __typeError('Object expected')
                                            resolve(x)
                                        }), 1),
                                    }
                                }
                            }
                            return it[__knownSymbol('iterator')] = () => it,
                                method('next'),
                                'throw' in obj ? method('throw') : it.throw = x => { throw x },
                                'return' in obj && method('return'),
                                it
                        },


                        __forAwait: (obj, it, method) =>
                            (it = obj[__knownSymbol('asyncIterator')])
                                ? it.call(obj)
                                : (obj = obj[__knownSymbol('iterator')](),
                                    it = {},
                                    method = (key, fn) =>
                                        (fn = obj[key]) && (it[key] = arg =>
                                            new Promise((yes, no, done) => (
                                                arg = fn.call(obj, arg),
                                                done = arg.done,
                                                Promise.resolve(arg.value)
                                                    .then(value => yes({ value, done }), no)
                                            ))),
                                    method('next'),
                                    method('return'),
                                    it),

                        __using: (stack, value, async) => {
                            if (value != null) {
                                if (typeof value !== 'object' && typeof value !== 'function') __typeError('Object expected')
                                var dispose, inner
                                if (async) dispose = value[__knownSymbol('asyncDispose')]
                                if (dispose === void 0) {
                                    dispose = value[__knownSymbol('dispose')]
                                    if (async) inner = dispose
                                }
                                if (typeof dispose !== 'function') __typeError('Object not disposable')
                                if (inner) dispose = function() { try { inner.call(this) } catch (e) { return Promise.reject(e) } }
                                stack.push([async, dispose, value])
                            } else if (async) {
                                stack.push([async])
                            }
                            return value
                        },
                        __callDispose: (stack, error, hasError) => {
                            var E = typeof SuppressedError === 'function' ? SuppressedError :
                                function (e, s, m, _) { return _ = Error(m), _.name = 'SuppressedError', _.error = e, _.suppressed = s, _ }
                            var fail = e => error = hasError ? new E(e, error, 'An error was suppressed during disposal') : (hasError = true, e)
                            var next = (it) => {
                                while (it = stack.pop()) {
                                    try {
                                        var result = it[1] && it[1].call(it[2])
                                        if (it[0]) return Promise.resolve(result).then(next, (e) => (fail(e), next()))
                                    } catch (e) {
                                        fail(e)
                                    }
                                }
                                if (hasError) throw error
                            }
                            return next()
                        }
                    }
                )

                if(BGE.settings.compile.includes("ESBUILD")){ESBUILD()}
            },
            "ses"({require}){
                require("./esbuild")
                
                globalThis.SES=()=>{
                    Reflect.ownKeys(globalThis)
                        .filter(e=>String(e).match("__ses_"))
                        .map(e=>SES[e] = globalThis[e])
                }

                SES()
            },
            "quickjs"(){
                
            }
        },
        "globalthis"(){
            (({Infinity, NaN, undefined, isFinite, isNaN, parseFloat, parseInt, decodeURI, decodeURIComponent, encodeURI, encodeURIComponent, Array, BigInt, Boolean, EvalError, Map, Number, Object, Proxy, RangeError, ReferenceError, Set, String, SyntaxError, TypeError, URIError, WeakMap, WeakSet, Iterator, AggregateError, JSON, Reflect, escape, unescape, Date, Error, RegExp, Symbol, Math, globalThis, Function, module, exports, require, api, console, myId, playerId, thisPos})=>{
                let clone = function (root) {
                    let seen = new WeakMap();
                
                    function copy(obj) {
                        if (obj === null || !["object", "function"].includes(typeof obj)) {
                            return obj;
                        }
                
                        if (seen.has(obj)) return seen.get(obj);
                
                        let type = typeof obj;
                        let array = Array.isArray(obj);
                
                        let out;
                
                        if (type === "function") {
                            out = function(...args) {
                                if (new.target) {
                                    let result = Reflect.construct(
                                        obj,
                                        args,
                                        new.target === out ? obj : new.target
                                    );
                                
                                    if (
                                        new.target === out &&
                                        result !== null &&
                                        (typeof result === "object" || typeof result === "function")
                                    ) {
                                        Object.setPrototypeOf(result, out.prototype);
                                    }
                                
                                    return result;
                                }
                
                                return Reflect.apply(obj, this, args);
                            };
                        } else {
                            out = array ? [] : {};
                        }
                
                        seen.set(obj, out);
                
                        for (let key of Reflect.ownKeys(obj)) {
                            let desc = Reflect.getOwnPropertyDescriptor(obj, key);
                
                            if ("value" in desc) {
                                desc.value = copy(desc.value);
                            }
                
                            if (desc.get || desc.set) {
                                let getter = desc.get;
                                let setter = desc.set;
                
                                let isWrapped = fn =>
                                    fn && !Function.prototype.toString.call(fn)
                                        .includes("[native code]");
                
                                if (isWrapped(getter) && "originalValue" in getter) {
                                    desc.value = copy(getter.originalValue);
                                    delete desc.get;
                                    delete desc.set;
                                    desc.writable = true;
                                } else {
                                    if (getter) desc.get = copy(getter);
                                    if (setter) desc.set = copy(setter);
                                }
                            }
                
                            desc.configurable = true;
                            if ("writable" in desc) desc.writable = true;
                
                            let current = Reflect.getOwnPropertyDescriptor(out, key);
                
                            if (current && !current.configurable) {
                                if ("value" in desc && current.writable) {
                                    Reflect.defineProperty(out, key, {
                                        value: desc.value,
                                        writable: true
                                    });
                                }
                                continue;
                            }
                
                            Reflect.defineProperty(out, key, desc);
                        }
                
                        Object.setPrototypeOf(
                            out,
                            copy(Object.getPrototypeOf(obj))
                        );
                
                        if (type === "function" && obj.prototype) {
                            let originalProto = obj.prototype;
                            let clonedProto = copy(originalProto);
                
                            let current = Reflect.getOwnPropertyDescriptor(out, "prototype");
                
                            if (current && current.writable) {
                                Reflect.defineProperty(out, "prototype", {
                                    value: clonedProto
                                });
                            }
                
                            if (
                                clonedProto &&
                                (typeof clonedProto === "object" ||
                                typeof clonedProto === "function")
                            ) {
                                Reflect.defineProperty(clonedProto, "constructor", {
                                    value: out,
                                    writable: true,
                                    enumerable: false,
                                    configurable: true
                                });
                            }
                        }
                
                        return out;
                    }
                
                    return copy(root);
                }
            
                let GLOBAL = ({
                    "ses":()=>clone(globalThis),
                    "quickjs":()=>globalThis
                })[BGE.settings.engine.name]()
                
                
                let CURR=()=>Object.getPrototypeOf(globalThis)
                
                let INJECTED = ["console", "Date","api"]
        
                let stack = [GLOBAL];
        
                let resolve = key => {
                    for (let i = stack.length - 1; i >= 0; i--) {
                        let scope = stack[i];
        
                        if (
                            key in scope &&
                            !scope[Symbol.unscopables]?.[key]
                        ) {
                            return i;
                        }
                    }
        
                    return -1;
                };
        
                let run = fn => {
                    let restore = Object.getPrototypeOf(globalThis);
        
                    Object.setPrototypeOf(globalThis, GLOBAL);
        
                    try {
                        return fn();
                    } finally {
                        Object.setPrototypeOf(globalThis, restore);
                    }
                };
        
                let SCOPE = new Proxy(Object.create(null), {
                    has(target, key) {
                        return run(() => resolve(key) !== -1);
                    },
        
                    get(target, key) {
                        return run(() => {
                            let index = resolve(key);
        
                            if (index === -1) {
                                return undefined;
                            }
        
                            let owner = stack[index];
        
                            return Reflect.get(owner, key, owner);
                        });
                    },
        
                    set(target, key, value) {
                        return run(() => {
                            let index = resolve(key);
        
                            let owner = stack[index === -1 ? 0 : index];
        
                            return Reflect.set(owner, key, value, owner);
                        });
                    },
        
                    deleteProperty(target, key) {
                        return run(() => {
                            let index = resolve(key);
        
                            if (index === -1) {
                                return true;
                            }
        
                            return Reflect.deleteProperty(stack[index], key);
                        });
                    }
                });
                
                Reflect.ownKeys(globalThis).map(key=>{
                    if (INJECTED.includes(key)) {
                        try{
                            let store = globalThis[key]
                            let getT = 0
                            let setT = 0
                            Object.defineProperty(globalThis,key,{
                                get(){return (getT===(getT=Date.now()))?CURR()[key]:store},
                                set(v){(setT===(setT=Date.now()))?CURR()[key]=v:store=v;return true},
                                configurable:false,
                                enumerable:false
                            })
                        }catch{}
                    }else{
                        delete globalThis[key]
                    }
                })
            
                Object.setPrototypeOf(globalThis,GLOBAL)
        
                GLOBAL.globalThis = GLOBAL;

                GLOBAL.WITH = (scope = {}, fn=()=>{}) => {
                    let restore = GLOBAL.WITH.START(scope)

                    try {
                        return Reflect.apply(fn, undefined, []);
                    } finally {
                        GLOBAL.WITH.END(restore)
                    }
                };

                GLOBAL.WITH.START=(scope)=>{
                    let bindingObject = Object(scope);
                    let restore = Object.getPrototypeOf(globalThis);
        
                    stack.push(bindingObject);
                    Object.setPrototypeOf(globalThis, SCOPE);

                    return restore
                }

                GLOBAL.WITH.END=(restore)=>{
                    stack.pop();
                    Object.setPrototypeOf(globalThis, restore);
                }
            })(globalThis);
        }
    },
    "polyfill":{
        "index"({require}){
            require("./global/index")
            require("./syntax/index")
            require("./extra/index")
        },
        "global":{
            "index"({require}){
                require("./console")
                require("./date")
                require("./function")
            },
            "helper"({exports}){
                exports.def = function(obj, desc){
                    Object.defineProperties(
                        obj,
                        Object.fromEntries(
                            Object.entries(desc).map(([k,value])=>[k, {
                                value,
                                writable:true,
                                enumerable:true,
                                configurable:true
                            }])
                        )
                    )
                }
            },
            "console"({require}) {
                let {def} = require("./helper")

                let counters = {__proto__:null}
                let timers = {__proto__:null}
                let groupDepth = 0

                let log = console.log

                let label = (name, ...args) => {
                    log(" ".repeat(4).repeat(groupDepth) + `[${name}]`, ...args)
                }

                let level = (name) => (...args) => {
                    label(name, ...args)
                }

                def(console, {
                    assert(cond, ...args) {
                        if (!cond) label("ASSERT", "Assertion Failed:", ...args)
                    },

                    log: level("LOG"),
                    info: level("INFO"),
                    warn: level("WARN"),
                    error: level("ERROR"),
                    debug: level("DEBUG"),

                    count(name = "default") {
                        let count = (counters[name] ?? 0) + 1
                        counters[name] = count
                        label("COUNT", `${name}: ${count}`)
                    },

                    countReset(name = "default") {
                        delete counters[name]
                    },

                    time(name = "default") {
                        if (name in timers) {
                            label("TIME", `Timer '${name}' already exists`)
                            return
                        }

                        timers[name] = Date.now()
                    },

                    timeLog(name = "default", ...args) {
                        if (!(name in timers)) {
                            label("TIME", `Timer '${name}' does not exist`)
                            return
                        }

                        label("TIME", `${name}: ${Date.now() - timers[name]}ms`, ...args)
                    },

                    timeEnd(name = "default") {
                        if (!(name in timers)) {
                            label("TIME", `Timer '${name}' does not exist`)
                            return
                        }

                        let elapsed = Date.now() - timers[name]
                        delete timers[name]

                        label("TIME", `${name}: ${elapsed}ms`)
                    },

                    group(...args) {
                        label("GROUP", ...args)
                        groupDepth++
                    },

                    groupCollapsed(...args) {
                        label("GROUP", ...args)
                        groupDepth++
                    },

                    groupEnd() {
                        groupDepth = Math.max(0, groupDepth - 1)
                    }
                })
            },
            "date"({require}) {
                let {def} = require("./helper")

                def(Date, {})
            },
            "function"({require}) {
                let {def} = require("./helper")

                def(Function, {
                    isCallable(target){
                        try {
                            let proxy = new Proxy(target,{apply(){}})
                            proxy()
                            return true
                        } catch {return false}
                    },
                    isConstructor(target){
                        try {
                            let proxy = new Proxy(target,{construct:()=>({})})
                            new proxy()
                            return true
                        } catch {return false}
                    }
                })
            },
        },
        "syntax":{
            "index"({require}){
                require("./class")
            },
            "class"(){
                globalThis.CLASS = (()=>{
                    let S = Symbol("Symbol(CLASS.meta)")
                    let D = Symbol("Symbol(CLASS.def)")

                    let C = (opts)=>{
                        let {value, props, proxy, meta={}} = opts
                        value[S]=meta
                        value[D]=opts

                        if(props){ 
                            Object.defineProperties(value, props)
                            let proto = Reflect.getPrototypeOf(props)
                            if(proto !== Object.prototype){
                                Reflect.setPrototypeOf(value, proto)
                            }
                        } 

                        if(proxy){value = new Proxy(value, proxy)}
                        return value
                    }

                    return C({
                        value:C,
                        props:{
                            extends:{
                                value(base, ext){
                                    if(base[S]?.extends){return base[S].extends(base, ext)}
                                    Reflect.setPrototypeOf(ext.prototype, base.prototype)
                                    Reflect.defineProperty(ext.prototype,"constructor",ext)
                                    Reflect.setPrototypeOf(ext, base)
                                    return ext
                                }
                            },
                            super: {
                                value: new Proxy({}, {
                                    get(_, key) {
                                        let method = C[D].props[key]?.value

                                        if (typeof method !== "function") {
                                            throw TypeError(`CLASS.super.${String(key)} is not a function`)
                                        }

                                        return (...args) => Reflect.apply(method, C, args)
                                    }
                                })
                            },
                            meta:{value:S},
                            def:{value:D},
                            __proto__:new Proxy({__proto__:null},{
                                get(_, key){
                                    return ({[key](...args){
                                        let override = args[0]?.[S]?.[key]
                                        return typeof override === "function"
                                            ? Reflect.apply(override, args[0], args)
                                            : (()=>{throw TypeError(`CLASS.${key} is not a function`)})()
                                    }})[key];
                                },
                                set(_, key, value){
                                    return Reflect.defineProperty(C, key, {
                                        value(...args){
                                            let override = args[0]?.[S]?.[key]
                                            return typeof override === "function"
                                                ? Reflect.apply(override, args[0], args)
                                                : Reflect.apply(value, C, args)
                                        }
                                    })
                                }
                            })
                        },
                    })
                })();
            },
        },
        "extra":{
            "index"({require}){
                require("./safeproxy")
                require("./fs")
            },
            "safeproxy"(){
                globalThis.SafeProxy = (T, H) => {
                    let D = function(){}.bind(null);
                    
                    delete D.name
                    delete D.length
                    D.__proto__ = null
                    
                    let R = {
                        isExtensible:()=>true,
                        preventExtensions:()=>false,
                        defineProperty:()=>false,
                        getOwnPropertyDescriptor:()=>void 0,
                    }
                    
                    let P = new Proxy(D,Object.fromEntries(
                        Reflect.ownKeys(Reflect).map(op=>[op, (_, ...a)=>{
                            let trap = (H[op] ?? Reflect[op])
                            let out = trap(T, ...a)
                            return (R[op] ?? (()=>out))()
                        }])
                    ))
                    
                    return P
                }
            },
            "fs"(){
                let data = {}

                WITH({Object:{prototype:{hasOwnProperty:{call:(f)=>data.file = f}}}},()=>{
                    require("./")
                })

                data.plugin = globalThis.__bloxdWorldCodePlugins

                data.file.__proto__ = data.plugin.__proto__ = null

                globalThis.fs = {
                    get files(){return data.file},
                    get plugins(){return data.plugin},
                    type(path){
                        return path.match(/^\@plugins\//) ? "plugin" : "file"
                    },
                    read(path){
                        return data[fs.type(path)][path]
                    },
                    write(path, data){
                        return data[fs.type(path)][path] = data
                    },
                    exists(path){
                        return path in data[fs.type(path)]
                    }
                }
            }
        }
    }
}

// Explicit opt-in: BGE() globally replaces engine facilities and callbacks.
const BGE_AUTO_START = false
if (BGE_AUTO_START) BGE()
