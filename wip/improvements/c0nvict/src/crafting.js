const RECIPES = [
  ["Yellow Wool", [{ requires: [{ items: ["Gold Coin"], amt: 500 }], produces: 1, station: "Artisan Bench" }]],
  ["Brown Wool", [{ requires: [{ items: ["Gold Coin"], amt: 300 }], produces: 1, station: "Artisan Bench" }]],
  ["Cyan Wool", [{ requires: [{ items: ["Gold Coin"], amt: 280 }], produces: 1, station: "Artisan Bench" }]],
  ["Red Wool", [{ requires: [{ items: ["Gold Coin"], amt: 200 }], produces: 1, station: "Artisan Bench" }]],
  ["Light Blue Wool", [{ requires: [{ items: ["Gold Coin"], amt: 100 }], produces: 1, station: "Artisan Bench" }]],
  ["Yellow Carpet", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Artisan Bench" }]],
  ["Red Carpet", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Artisan Bench" }]],
  ["Light Blue Carpet", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Artisan Bench" }]],
  ["Aura XP Potion", [{ requires: [{ items: ["Gold Coin"], amt: 3 }], produces: 1, station: "Potion Table" }]],
  ["Aura XP Potion II", [{ requires: [{ items: ["Gold Coin"], amt: 5 }], produces: 1, station: "Potion Table" }]],
  ["Speedboat", [{ requires: [{ items: ["Gold Coin"], amt: 60 }], produces: 1, station: "Workbench" }]],
  ["White Balloon", [{ requires: [{ items: ["Gold Coin"], amt: 5 }], produces: 15, station: "Workbench" }]],
  ["Frag Grenade", [{ requires: [{ items: ["Gold Coin"], amt: 5 }], produces: 1, station: "Workbench" }]],
  ["M1911", [{ requires: [{ items: ["Gold Coin"], amt: 15 }], produces: 1, station: "Workbench" }]],
  ["Deagle", [{ requires: [{ items: ["Gold Coin"], amt: 30 }], produces: 1, station: "Workbench" }]],
  ["TAR-21", [{ requires: [{ items: ["Gold Coin"], amt: 60 }], produces: 1, station: "Workbench" }]],
  ["FMR", [{ requires: [{ items: ["Gold Coin"], amt: 100 }], produces: 1, station: "Workbench" }]],
  ["AWP", [{ requires: [{ items: ["Gold Coin"], amt: 150 }], produces: 1, station: "Workbench" }]],
  ["Block-19", [{ requires: [{ items: ["Gold Coin"], amt: 160 }], produces: 1, station: "Workbench" }]],
  ["DMR", [{ requires: [{ items: ["Gold Coin"], amt: 195 }], produces: 1, station: "Workbench" }]],
  ["SKAR", [{ requires: [{ items: ["Gold Coin"], amt: 240 }], produces: 1, station: "Workbench" }]],
  ["Mini Izu", [{ requires: [{ items: ["Gold Coin"], amt: 290 }], produces: 1, station: "Workbench" }]],
  ["VSR", [{ requires: [{ items: ["Gold Coin"], amt: 350 }], produces: 1, station: "Workbench" }]],
  ["MP40", [{ requires: [{ items: ["Gold Coin"], amt: 415 }], produces: 1, station: "Workbench" }]],
  ["Double Barrel", [{ requires: [{ items: ["Gold Coin"], amt: 490 }], produces: 1, station: "Workbench" }]],
  ["M16", [{ requires: [{ items: ["Gold Coin"], amt: 585 }], produces: 1, station: "Workbench" }]],
  ["AK-47", [{ requires: [{ items: ["Gold Coin"], amt: 620 }], produces: 1, station: "Workbench" }]],
  ["Striker-12", [{ requires: [{ items: ["Gold Coin"], amt: 820 }], produces: 1, station: "Workbench" }]],
  ["Workbench", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Fur Chestplate", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Maple Wood Planks", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Stone Sword", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Wood Sword", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Stone Axe", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Wood Axe", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Wood Pickaxe", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]],
  ["Stone Pickaxe", [{ requires: [{ items: ["Bedrock"], amt: 1 }], produces: 1, station: "Workbench" }]]
];

export function applyPlayerCraftingRecipes(playerId) {
  for (const [itemName, recipe] of RECIPES) {
    api.editItemCraftingRecipes(playerId, itemName, recipe);
  }
}
