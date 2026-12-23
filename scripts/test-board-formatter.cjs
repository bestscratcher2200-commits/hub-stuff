const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function formatter(edition,variant){const file=`${variant?'improvements/board-formatter':'github-repositories/sulfrox/BoardFormatter'}/${edition}-edition.html`;const html=fs.readFileSync(file,'utf8'),script=html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1],context=vm.createContext({});vm.runInContext(script,context);return context.Autoformat;}
function decode(edition,formatted){const parts=edition==='block'?[formatted]:formatted.split('\n\n\n');let captured;const context=vm.createContext({eval:s=>{captured=s}});for(let part of parts){if(edition==='board')part=part.replace(/^press to code\n/,'');vm.runInContext(part,context,{timeout:1000});}return captured;}
for(const edition of ['board','book','block']){
 test(`${edition}: original fails carriage return; derivative roundtrips CRLF`,()=>{const source='globalThis.result=1;\r\nglobalThis.result++;';assert.throws(()=>decode(edition,formatter(edition,false)(source)),err=>err.name === "SyntaxError");assert.equal(decode(edition,formatter(edition,true)(source)),source);});
 test(`${edition}: randomized characters, escapes and board boundaries roundtrip`,()=>{let seed=0x2b5683,random=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};const chars=['a','z',' ','\n','\r','\t','\0','\\','"','\u2028','\u2029','\ud83d','\ude80','é','\x1b'];const f=formatter(edition,true);for(let k=0;k<400;k++){let s='';for(let i=0,n=random(500);i<n;i++)s+=chars[random(chars.length)];let encoded=f(s);assert.equal(decode(edition,encoded),s,`case ${k}`);const max=edition==='board'?16:edition==='book'?19:80;assert.ok(encoded.split('\n').every(line=>line.length<=max),`line width in case ${k}`);if(edition!=='block')for(const part of encoded.split('\n\n\n'))assert.ok(part.split('\n').length<=(edition==='board'?7:13),`line count in case ${k}`);}});
}
test('anti-filter transformation can break keywords and is disabled by default in derivatives',()=>{
 for(const edition of ['board','book','block']){
  const file=`improvements/board-formatter/${edition}-edition.html`,html=fs.readFileSync(file,'utf8');
  assert.doesNotMatch(html,/<input id="anti_filter"[^>]*\bchecked\b/);
  const elements={input:{value:'class Test {}\r\nglobalThis.done=1;'},output:{value:''},anti_filter:{checked:false}};
  const ctx=vm.createContext({document:{getElementById:id=>elements[id]}});vm.runInContext(html.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1],ctx);ctx.FormatNow();
  assert.equal(edition==='block'?elements.output.value:decode(edition,elements.output.value),elements.input.value);
  const transformed=ctx.do_anti_filter('class Test {}');assert.throws(()=>new vm.Script(transformed),SyntaxError);
 }
});
