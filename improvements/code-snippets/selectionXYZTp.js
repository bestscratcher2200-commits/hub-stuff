// code blockに書いてください
const toPositions = [  // [x,y,z]の配列です。この中からランダムに選ばれます
  [1,1,1],
  [2,2,2],
  [3,3,3]
] 

if (typeof myId === "undefined" || myId == null) throw new Error("A player is required for teleportation");
if (!Array.isArray(toPositions) || !toPositions.length || !toPositions.every(p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite))) {
  throw new Error("Provide at least one finite [x,y,z] destination");
}
const posIndex = Math.floor(Math.random() * toPositions.length) // indexを決定します

api.setPosition(myId,toPositions[posIndex]) // 移動させる
