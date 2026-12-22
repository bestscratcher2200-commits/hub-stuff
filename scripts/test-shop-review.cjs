const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');
const code=fs.readFileSync(path.join(__dirname,'../github-repositories/owcer/Bloxd-Shop-API-Docs/ats.js'),'utf8').split('//Code Block')[0];
function setup(initial){const inv={...initial},items=[],messages=[],ops=[];const api={
 createShopItem:(category,key,item)=>items.push({category,key,item}),
 getInventoryItemAmount:(_,name)=>inv[name]||0,
 removeItemName:(_,name,amount)=>{const removed=Math.min(inv[name]||0,amount); inv[name]=(inv[name]||0)-removed;ops.push({type:'remove',name,requested:amount,removed})},
 giveItem:(_,name,amount)=>{inv[name]=(inv[name]||0)+amount;ops.push({type:'give',name,amount});return amount},
 sendOverShopInfo:(_,m)=>messages.push(m)
};const math=Object.create(Math);math.random=()=>0;const ctx=vm.createContext({api,Math:math});vm.runInContext(code,ctx);return {ctx,items,inv,ops,messages};}
function purchase(s,trade){s.ctx.ats('test',[trade]);const row=s.items[0];s.ctx.onPlayerBoughtShopItem('player',row.category,row.key,row.item,'');}
test('shop rejects a sampled affordable price when the range maximum is unaffordable',()=>{const s=setup({'Coin':1});purchase(s,[1,'Prize',-1,-10,'Coin']);assert.equal(s.inv.Coin,1);assert.equal(s.inv.Prize,undefined);assert.equal(s.ops.length,0)});
test('shop duplicate requirements are checked separately, not added together',()=>{const s=setup({'Coin':5});purchase(s,[1,'Prize',-5,'Coin',-5,'Coin']);assert.equal(s.inv.Prize,1);assert.deepEqual(s.ops.filter(x=>x.type==='remove').map(x=>x.removed),[5,0]);});
