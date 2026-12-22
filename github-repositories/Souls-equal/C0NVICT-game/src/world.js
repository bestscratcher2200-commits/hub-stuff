export function cme(...args) {
  const id = api.attemptCreateMeshEntity(...args);
  cme.a.push(id);
  return id;
}
cme.a = [];
cme.del = () => {
  for (let i = cme.a.length - 1; i >= 0; i--) {
    try { api.deleteMeshEntity(cme.a[i]); } catch {}
    cme.a.pop();
  }
};
//-164.5, -174, 47.5
const SIGNS = [
    { pos: [-164.5, -174, 47.5], label: "Dragon Egg Incubator", color: "lime" },
    { pos: [-186.5, -173.5, 64.5], label: "Frost Dragon", color: "white" },
    { pos: [-171.5, -173.5, 78.5], label: "Fire Dragon", color: "orange" },
    { pos: [-158.5, -173.5, 68.5], label: "Storm Dragon", color: "lightgray" },
    { pos: [-129.5, -170.5, 94.5], label: "Dragon Food", color: "Skyblue" },
    { pos: [-154, -170, 105.5], label: "Forge Armour With Shards", color: "Pink" },
    { pos: [13.5, -170, 21.1], label: "Bosses", color: "Red" },
     { pos: [143.5, -175, 452.5], label: "J3lue Boss", color: "Skyblue" },
    { pos: [143.5, -175, 444.5], label: "The_OP_player Boss", color: "Violet" },
     { pos: [143.5, -175, 437.5], label: "[UNAVAILABLE] SUSSYPRIME Boss", color: "Gray" },
  { pos: [125.5, -172.5, 437.5], label: "Who Are We?", color: "white" },
  { pos: [115.5, -172.5, 441.5], label: "Credits", color: "orange" },
  { pos: [27.5, -172, 13.5], label: "Equip Auras", color: "gold" },
  { pos: [19.5, -169, 28.5], label: "Redeem Pets", color: "lime" },
    {pos: [37.5, -169, 9.5], label: "Afterlands", color: "cyan"},
  { pos: [49.5, -168, 23.5], label: "Sell Items", color: "pink" },
    { pos: [3.5, -167, -62.5], label: "[💀] Spawner", color: "cyan" },
    { pos: [-22.5, -167, -76.5], label: "[💀] Spawner", color: "cyan" },
    { pos: [-43.5, -172, 17.5], label: "[🧟] Spawner", color: "cyan" },
    { pos: [-30.5, -172, 109.5], label: "[💀] Spawner", color: "cyan" },
    { pos: [-14.5, -172, 103.5], label: "[🧟] Spawner", color: "cyan" },
     { pos: [113.5, -172, 176.5], label: "[🪨] Spawner", color: "cyan" },
    { pos: [2.5, -172, 180.5], label: "[🐻] Spawner", color: "cyan" },
        { pos: [191.5, -171, 99.5], label: "[👻] Spawner", color: "cyan" },
     { pos: [70.5, -172, -47.5], label: "[🪨] Spawner", color: "cyan" },
    { pos: [12.5, -173, -68.5], label: "[🧟] Spawner", color: "cyan" },
    { pos: [174.5, -171, 104.5], label: "[💀] Spawner", color: "cyan" },
    { pos: [173.5, -171, -112.5], label: "[🦂] Spawner", color: "cyan" }
];

function spawnSigns() {
  for (const sign of SIGNS) {
    const id = cme("Box", { width: 1, height: 1, depth: 1, backFaceCulling: false, animateTexture: false, autoRotate: false, emissiveColor: [255, 255, 255] });
    if (!id) continue;
    api.setPosition(id, ...sign.pos);
    api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", { content: [{ str: sign.label, style: { color: sign.color } }] }, true);
  }
}
const NPCS = [
    { pos: [44.5, -170, 95.5], opts: { size: 1, pose: "standing", textures: { hat: "tentacle_guy", head: "tentacle_guy", eyes: "tentacle_guy", skin: "tentacle_guy" } }, name: "Cave Monster" },
  { pos: [118.5, -172, 12.5], opts: { size: 1, pose: "standing", textures: { hat: "hat_1_0", head: "head_3_0", eyes: "eyes_0_4", eyebrows: "eyebrows_1_0", skin: "skin_0_12" } }, name: "Garry - Enchantment Officer" },
     { pos: [115.5, -165, 170.5], opts: { size: 1, pose: "standing", textures: { hat: "portal_mage", head: "portal_mage", eyes: "portal_mage", eyebrows: "eyebrows_1_0", skin: "portal_mage" } }, name: "Enrique" },
  { pos: [-56, -173, 166], opts: { size: 1, pose: "standing", textures: { hat: "hat_2_3", head: "head_6_0", eyes: "eyes_0_4", eyebrows: "eyebrows_1_0", skin: "skin_0_10", legs: "legs_1_3", cape: "cape_0_2", body: "body_7_3" } }, name: "Olive" },
  { pos: [35.5, -173.5, 5.5], opts: { size: 0.75, pose: "sitting", textures: { head: "head_1_0", eyes: "eyes_0_4", eyebrows: "eyebrows_0", skin: "skin_1_3", hats: "hat_0" } }, name: "Intergalactic James" }
];

// NPC "rangs" spéciaux, avec étoile magenta et nametag custom
const RANK_NPCS = [
  { pos: [-339.5, -170, 169.5], opts: { size: 1, pose: "standing", textures: { hat: "hat_3_1", head: "head_1_0", eyes: "eyes_8_1", eyebrows: "eyebrows_2_0", skin: "skin_0_12", legs: "legs_1_0" } }, name: "Killford" },
  { pos: [-244.5, -173, 205], opts: { size: 1, pose: "standing", textures: { hat: "hat_3_1", head: "head_1_12", eyes: "eyes_8_0", eyebrows: "eyebrows_2_0", skin: "skin_0_4", legs: "legs_1_0" } }, name: "C0NVICT" }
];

function spawnNpcs() {
  for (const npc of NPCS) {
    const id = api.attemptCreateMeshEntity("Person", npc.opts, npc.name);
    if (id) api.setPosition(id, ...npc.pos);
  }

  for (const npc of RANK_NPCS) {
    const id = api.attemptCreateMeshEntity("Person", npc.opts, npc.name);
    if (!id) continue;
    api.setPosition(id, ...npc.pos);
    api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", {
      content: [{ icon: "star", mainRGB: "magenta", chatTag: [] }, { str: npc.name }]
    }, true);
  }
}

export function setupWorld() {
  spawnSigns();
  spawnNpcs();
}

export function setupPlayerDirectionArrows(playerId) {//-148.5, -173, 93.5
  api.setDirectionArrow(playerId, "id_1", [16.5, -173, 15.5], "Spawn", true, { color: "gold" });
  api.setDirectionArrow(playerId, "id_2", [117.5, -172, 18.5], "Enchants", true, { color: "gold" });
}

// Les marqueurs de navigation font partie du système monde.
const MAP_MARKERS = [
    { id: "marker_desert", name: "Le Fort En Gres", pos: [-23.5, -173, -45.5] },
    { id: "marker_starter", name: "Starter Island", pos: [-41.5, -173, 19.5] },
    { id: "marker_icey", name: "Frosted Fables", pos: [-26.5, -173, 107.5] },
    { id: "marker_dungeon", name: "Knight's Wraith", pos: [-56.5, -173, 169.5] },
    { id: "marker_bear", name: "Pine Flat", pos: [6.5, -173, 169.5] },
    { id: "marker_mexican", name: "Lighthouse Hill", pos: [103.5, -173, 180.5] },
    { id: "marker_crone", name: "Lincastle", pos: [161.5, -173, 90.5] },
    { id: "marker_volcano", name: "Jam Doughnut Volcano", pos: [57.5, -170, 96.5] },
    { id: "marker_golem", name: "Golem Settlement", pos: [61.5, -173, -43.5] },
    { id: "marker_industria", name: "Industria", pos: [170.5, -173, -92.5] },
     { id: "marker_dragon", name: "Dragon Village", pos: [-148.5, -173, 93.5] }
];

let visibleMarkers = {};

export function setupMapMarkers(playerId) {
    visibleMarkers[playerId] = {};
}

export function tickMapMarkers() {
    let pids = api.getPlayerIds();

    for (let pId of pids) {
        let pPos = api.getPosition(pId);
        if (!pPos) continue;

        if (!visibleMarkers[pId]) {
            visibleMarkers[pId] = {};
        }

        for (let marker of MAP_MARKERS) {
            let dx = pPos[0] - marker.pos[0];
            let dz = pPos[2] - marker.pos[2];
            let dist = Math.sqrt(dx * dx + dz * dz);

            let isCurrentlyVisible = visibleMarkers[pId][marker.id] || false;

            if (dist < 50 && !isCurrentlyVisible) {
                api.setDirectionArrow(pId, marker.id, marker.pos, marker.name, true, { colour: "yellow" });
                visibleMarkers[pId][marker.id] = true;
            }
            else if (dist > 50 && isCurrentlyVisible) {
                api.clearDirectionArrow(pId, marker.id);
                visibleMarkers[pId][marker.id] = false;
            }
        }
    }
}

export function clearMapMarkers(playerId) {
    for (let marker of MAP_MARKERS) {
        api.clearDirectionArrow(playerId, marker.id);
    }
    delete visibleMarkers[playerId];
}
