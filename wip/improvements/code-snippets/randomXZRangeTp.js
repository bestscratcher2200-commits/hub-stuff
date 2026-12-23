// code blockに書くこと
const y = 200 // tpするときのyの高さ
const xRange = [-200,200] // tpするときのxの範囲。0個目<1個目の順の関係にしてください
const zRange = [-200,200] // 同じくzの範囲
if (typeof myId === "undefined" || myId == null) throw new Error("A player is required for teleportation");
if (!Number.isFinite(y) || ![xRange,zRange].every(r => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite) && r[0] < r[1])) {
  throw new Error("Teleport ranges must be finite ascending pairs and y must be finite");
}
const x = Math.random() * (xRange[1] - xRange[0]) + xRange[0] // xを求める
const z = Math.random() * (zRange[1] - zRange[0]) + zRange[0] // zを求める
api.setPosition(myId,x,y,z) // 移動させる
