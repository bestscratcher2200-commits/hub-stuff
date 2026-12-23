const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function setup(variant){const c=vm.createContext({});vm.runInContext(fs.readFileSync((variant?'improvements/transpiler/':'github-repositories/GlitchHunterCoder/Bloxd-Transpiler/')+'src.js','utf8'),c);return (expr,timeout=500)=>vm.runInContext(expr,c,{timeout});}
const parse=(token,src)=>`Transpiler.createTranspiler({tokens:{WORD:${token}},start:'program',rules:{program:{pattern:['WORD']}}}).parse(${JSON.stringify(src)})`;
test('upstream discards case-insensitive regex flag',()=>{let run=setup(false);assert.throws(()=>run(parse('/abc/i','ABC')),/Unexpected character/)});
test('variant preserves case insensitive, dotall and Unicode token flags',()=>{let run=setup(true);assert.equal(run(parse('/abc/i','ABC')),'ABC');assert.equal(run(parse('/a.b/s','a\nb')),'a\nb');assert.equal(run(parse('/\\u{1F333}/u','🌳')),'🌳');});
test('upstream empty-match tokens can stall tokenization',()=>{let run=setup(false);assert.throws(()=>run(parse('/a*/','b'),60),/timed out/)});
test('variant rejects zero-length regex and empty-string token matches',()=>{let run=setup(true);assert.throws(()=>run(parse('/a*/','b')),/matched empty text/);assert.throws(()=>run(parse('""','b')),/matched empty text/)});
test('normal grammar still parses and reports unexpected characters',()=>{let run=setup(true);assert.equal(run(parse('/[a-z]+/','abc')),'abc');assert.throws(()=>run(parse('/[a-z]+/','abc1')),/Unexpected character/)});
test('stateful global and sticky flags do not stop subsequent token matches',()=>{let run=setup(true);const s=`Transpiler.createTranspiler({tokens:{WORD:/[a-z]/gi},start:'program',rules:{program:{pattern:[{many:'WORD'}]}}}).parse('AbC')`;assert.equal(run(s),'AbC');});
