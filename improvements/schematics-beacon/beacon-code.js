// Focused derivative of sulfrox's beacon example. See README and license.
;(() => {
const [x0, y0, z0] = thisPos;
let x=x0,y=y0,z=z0;
const now=api.now();
if(!Number.isFinite(now)) throw new Error("Beacon clock is unavailable");
const key=JSON.stringify([x,y,z]);
const state=globalThis.__schematicsBeaconCooldowns ||= Object.create(null);
const last=state[key];
if(typeof last === "number" && now-last < 10000) {
  api.sendMessage(myId, "You need to wait until the beacon beam disappears to activate it again", {color:"red"});
  return;
}
y += 1
api.playParticleEffect({
dir1: [-1, -1, -1],
dir2: [1, 1, 1],
pos1: [x, y-50, z],
pos2: [x + 1, y + 1, z + 1],
texture: "bubble",
minLifeTime: 4,
maxLifeTime: 5,
minEmitPower: 2,
maxEmitPower: 5,
minSize: 0.25,
maxSize: 0.35,
manualEmitCount: 72*50,
gravity: [0, 150, 0],
colorGradients: [
{
timeFraction: 0,
minColor: [125, 245, 255, 1],
maxColor: [200, 200, 255, 1],
},
],
velocityGradients: [
{
timeFraction: 3,
factor: 0.1,
factor2: 0.09,
},
],
blendMode: 1,
})

state[key]=now;
})();
