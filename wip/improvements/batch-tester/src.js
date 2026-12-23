globalThis.vars={}
globalThis.methods=[
  [
    (()=>{
      console.log("test1")
    }),
    (()=>{
      console.log("test2")
    }),
    (()=>{
      console.log("test3")
    })
    //each function is ran in order
  ]
  //put test method as array of functions
]

globalThis.tests = [  
  () => {}, //KEEP THIS
  () => {
    console.log("being tested")
  } //example
];

globalThis.tags = [
  "BASE", //KEEP THIS
  "consoleLogTest" //example
];

globalThis.results = {BASE:{}};

let wait = 0;
let test = [0, 0, 0]; // Currently executing [testIndex, methodIndex, blockIndex]
let nextTest = [0, 0, 0]; // Persist the next step before invoking potentially interrupted code
let testF = null;
globalThis.BASE = results.BASE;

function bfg(logMsg) {
  // Results can contain sensitive code or measurements. Do not broadcast by default.
  const chunks = String(logMsg).match(/[\s\S]{1,2000}/g) || [];
  for (const chunk of chunks) {
    if (typeof myId !== "undefined" && myId != null) api.sendMessage(myId, chunk);
    else if (typeof api.log === "function") api.log(chunk);
  }
}

function tick() {
  if (wait == void 0 || ++wait < 20) return;
  wait = 0;

  if (!nextTest) {
    wait = void 0;
    bfg(JSON.stringify(results));
    return;
  }
  if (!Array.isArray(tests) || !tests.length || !Array.isArray(methods) || !methods.length ||
      methods.some(method => !Array.isArray(method) || !method.length)) {
    wait = void 0;
    bfg("BatchTester: tests and methods must be non-empty arrays of non-empty step arrays.");
    return;
  }

  const [ti, mi, bi] = nextTest;
  test = [ti, mi, bi];
  testF = tests[ti];
  const block = methods[mi][bi];
  let nextTi = ti, nextMi = mi, nextBi = bi + 1;
  if (nextBi >= methods[mi].length) { nextBi = 0; nextMi++; }
  if (nextMi >= methods.length) { nextMi = 0; nextTi++; }
  nextTest = nextTi >= tests.length ? null : [nextTi, nextMi, nextBi];

  // Advance first, preserving the upstream interrupted-step behavior.
  if (typeof block === "function") block();
}

function addResult(field, value, baseValue) {
  if (!Object.hasOwn(results, "BASE")) Object.defineProperty(results, "BASE", {value:{}, writable:true, enumerable:true, configurable:true});
  let target = results.BASE;
  if (test[0] !== 0) {
    const key = tags[test[0]] ?? test[0];
    if (!Object.hasOwn(results, key)) Object.defineProperty(results, key, {value:{}, writable:true, enumerable:true, configurable:true});
    target = results[key];
  }
  Object.defineProperty(target, field, {value:test[0] === 0 ? baseValue : value, writable:true, enumerable:true, configurable:true});
}
