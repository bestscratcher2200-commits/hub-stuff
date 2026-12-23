/*
    TESTING: /tree stats   /treeclass Warrior   /treepoints 20   /treestats 20   /treeset playerLevel 5   /treereset
    testing can be removed after
*/

import {
    usePlayerMana,
    awardPlayerXP,
    awardPlayerStatPoint,
    setPlayerStat,
} from "./features.js"
import {addPlayerClassSkill, resetPlayerClass} from "./classes.js"
import {updatePlayerUI, setPlayerTag} from "./playerInfo.js"
import {setTimeout, setInterval, clearInterval} from "@plugins/helpers"

//Classes skills
export var Classes = {
    Warrior: {
        "Cleave": { cost: 1, info: "Swing wide and hit every enemy in front of you." },
        "Heavy Cleave": { from: "Cleave", cost: 2, level: 3, info: "Cleave hits much harder." },
        "Flame Cleave": { from: "Heavy Cleave", cost: 3, level: 5, block: ["Frost Cleave"], info: "Cleave sets enemies on fire." },
        "Frost Cleave": { from: "Heavy Cleave", cost: 3, level: 5, info: "Cleave slows enemies down." },
        "Shield Up": { cost: 1, info: "Block most of the damage from the front." },
        "Iron Skin": { from: "Shield Up", cost: 2, needs: { defence: 3 }, info: "Take less damage while you block." },
        "War Cry": { cost: 1, info: "Nearby allies hit harder for a while." },
        "Charge": { cost: 1, mana: 50, info: "Dash forward and knock enemies back." },
    },
    Archer: {
        "Power Shot": { cost: 1, info: "A slow arrow that hits very hard." },
        "Piercing Shot": { from: "Power Shot", cost: 2, level: 3, info: "Power Shot flies through enemies." },
        "Quick Step": { cost: 1, info: "Hop back out of danger." },
        "Arrow Rain": { cost: 1, level: 2, info: "Arrows fall on an area." },
        "Hawk Eye": { cost: 1, needs: { agility: 2 }, info: "Spot enemies from far away." },
    },
    Wizard: {
        "Fireball": { cost: 1, info: "Throw a ball of fire." },
        "Meteor": { from: "Fireball", cost: 3, level: 5, block: ["Inferno"], info: "Fireball falls from the sky, bigger and slower." },
        "Inferno": { from: "Fireball", cost: 3, level: 5, info: "Fireball leaves fire on the ground." },
        "Frost Bolt": { cost: 1, info: "A bolt of ice that slows enemies." },
        "Blink": { cost: 1, level: 2, info: "Teleport a short way forward." },
        "Arcane Shield": { cost: 1, mana: 100, info: "A magic shield that blocks one hit." },
    },
    Knight: {
        "Shield Bash": { cost: 1, info: "Slam your shield into an enemy." },
        "Holy Blade": { cost: 1, info: "Your sword glows and hits harder." },
        "Guardian": { cost: 2, level: 7, info: "Take some of the damage meant for an ally." },
        "Last Stand": { cost: 2, level: 10, info: "Survive one killing blow." },
    },
    Tank: {
        "Iron Wall": { cost: 1, info: "Plant your feet and stop everything in front of you." },
        "Taunt": { cost: 1, info: "Enemies attack you instead of your friends." },
        "Stone Skin": { cost: 2, level: 7, info: "Take much less damage for a while." },
        "Unbreakable": { cost: 2, level: 10, info: "Nothing can knock you back." },
    },
    Vanguard: {
        "Spear Rush": { cost: 1, info: "Run through enemies with your spear." },
        "Rally": { cost: 1, info: "Allies near you move faster." },
        "Break Line": { cost: 2, level: 7, info: "A heavy hit that knocks enemies over." },
        "War Banner": { cost: 2, level: 10, info: "Plant a banner that makes allies stronger." },
    },
    Assassin: {
        "Backstab": { cost: 1, info: "Huge damage when you hit from behind." },
        "Vanish": { cost: 1, info: "Turn invisible for a moment." },
        "Poison Blade": { cost: 2, level: 7, info: "Your hits poison enemies." },
        "Death Mark": { cost: 2, level: 10, info: "A marked enemy takes extra damage." },
    },
    Berserker: {
        "Rage": { cost: 1, info: "Hit harder the lower your health is." },
        "Frenzy": { cost: 1, info: "Attack faster for a while." },
        "Whirlwind": { cost: 2, level: 7, info: "Spin and hit everything around you." },
        "Bloodlust": { cost: 2, level: 10, info: "Heal a little with every hit." },
    },
    Rogue: {
        "Smoke Bomb": { cost: 1, info: "A cloud that blinds enemies." },
        "Dagger Toss": { cost: 1, info: "Throw a quick dagger." },
        "Tumble": { cost: 2, level: 7, info: "Roll past an attack." },
        "Pickpocket": { cost: 2, level: 10, info: "Steal extra loot from enemies." },
    },
    Alchemist: {
        "Healing Brew": { cost: 1, info: "Throw a potion that heals an area." },
        "Fire Flask": { cost: 1, info: "Throw a flask that bursts into flames." },
        "Acid Splash": { cost: 2, level: 7, info: "Acid that weakens armour." },
        "Elixir": { cost: 2, level: 10, info: "A drink that makes an ally stronger." },
    },
    Hunter: {
        "Snare Trap": { cost: 1, info: "Set a trap that holds an enemy still." },
        "Track": { cost: 1, info: "See where enemies are hiding." },
        "Beast Call": { cost: 2, level: 7, info: "A wild animal fights for you." },
        "Volley": { cost: 2, level: 10, info: "Shoot many arrows at once." },
    },
    Cleric: {
        "Heal": { cost: 1, info: "Heal yourself or an ally." },
        "Smite": { cost: 1, info: "Strike an enemy with holy light." },
        "Blessing": { cost: 2, level: 7, info: "Nearby allies take less damage." },
        "Purify": { cost: 2, level: 10, info: "Remove bad effects from an ally." },
    },
}
//classes descriptions and costs/criteria
export var ClassChoices = {
    Warrior: { info: "Fights up close. Tough and strong." },
    Archer: { info: "Fights from far away with a bow." },
    Wizard: { info: "Bends raw magic into spells." },
    Knight: { from: "Warrior", level: 5, cost: 1, info: "Sword and shield, protects the weak." },
    Tank: { from: "Warrior", level: 5, cost: 1, info: "Heavy armour. Takes the hits for the team." },
    Vanguard: { from: "Warrior", level: 5, cost: 1, info: "Leads the charge and breaks the enemy line." },
    Assassin: { from: "Archer", level: 5, cost: 1, info: "Strikes from the shadows for huge damage." },
    Berserker: { from: "Archer", level: 5, cost: 1, info: "Gets stronger the more it gets hurt." },
    Rogue: { from: "Archer", level: 5, cost: 1, info: "Quick, sneaky and full of tricks." },
    Alchemist: { from: "Wizard", level: 5, cost: 1, info: "Brews potions that heal or burn." },
    Hunter: { from: "Wizard", level: 5, cost: 1, info: "Tracks prey with traps and wild animals." },
    Cleric: { from: "Wizard", level: 5, cost: 1, info: "Heals and protects the party." },
}
//basic stat info
export var Stats = {
    Strength: { key: "strength", per: 0.01, info: "Each point adds 0.01x damage." },
    Agility: { key: "agility", per: 0.0025, max: 0.25, info: "Each point adds 0.25% dodge chance, up to 25%." },
    Intelligence: { key: "intelligence", per: 2, info: "Each point adds 2 mana." },
    Defense: { key: "defence", per: 100, info: "Damage taken drops by def / (def + 100)." },
    Health: { key: "health", per: 2, info: "Each point adds 2 HP." },
    Vitality: { key: "vitality", per: 1, info: "Each point adds 1 vitality, the mana for heals." },
}
//self explenatory
var MaxClassSkills = 4
var ClassPointLevel = 5
var TreeTesters = ["I_am_Fridgee", "SUSSYNOTPRIME"] //testing - can be removed when finished
var TreeTitle = "SKILL-TREE"
var TreeTab = "Skill Tree"

//when player howers over the tabs it shows info
var Tabs = [
    {page: "class", shop: "openClass", label: "Class", title: "CLASS", icon: "Crown", image: "shield-halved", gem: [242, 192, 64], info: "Pick your class and subclass."},
    {page: "stats", shop: "openStats", label: "Stats", title: "STATS", icon: "Bars", image: "chart-simple", gem: [92, 186, 246], info: "Spend your stat points."},
    {page: "skills", shop: "openTree", label: "Skill Tree", title: TreeTitle, icon: "Tree", image: "sitemap", gem: [64, 235, 120], info: "Spend your skill points."},
]

//board settings
var TreeColors = {
    board: [9, 11, 10],
    rim: [24, 104, 62],
    stud: [176, 22, 104],
    decor: [17, 40, 28],
    plate: [13, 20, 16],
    line: [88, 92, 96],
    locked: [84, 12, 54],
    ready: [226, 30, 140],
    unlocked: [64, 235, 120],
    blocked: [96, 92, 104],
    marker: [245, 240, 215],
    text: [205, 240, 216],
}

var BoardWidth = 3.6
var BoardHeight = 2.4
var BoardDistance = 3
var BoardTilt = 0.14
var TreeWidth = 1.53
var TreeHeight = 0.8
var CoreHeight = -0.19
var HeaderHeight = BoardHeight / 2 - 0.2
var NodeSize = 0.2
var NodeReach = 0.22
var LineWidth = 0.035
var PiecesPerTick = 12
var ClickGap = 250
var WalkAwayDistance = 7
var HostSize = 0.05
var GemHost = 0.03

var Font = {
    A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "22222", J: "11152", K: "55655", L: "44447", M: "57755",
    N: "65555", O: "25552", P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222", U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", Z: "71247",
    0: "75557", 1: "62222", 2: "71747", 3: "71317", 4: "55711", 5: "74717", 6: "74757", 7: "71111", 8: "75757", 9: "75711", "-": "00700",
}

//made in mesh-forge :p
var Icons = {
    Warrior: [[[.13,.6,.05],[.0849,.0849,.025],[0,0,-.7854],[232,238,242]],[[.092,.092,.05],[.297,.297,.025],[0,0,0],[232,238,242]],[[.03,.48,.012],[.0707,.0707,.056],[0,0,-.7854],[150,160,176]],[[.42,.07,.08],[-.1414,-.1414,.04],[0,0,-.7854],[242,192,64]],[[.07,.17,.07],[-.2263,-.2263,.035],[0,0,-.7854],[104,64,38]],[[.1,.1,.08],[-.3041,-.3041,.04],[0,0,0],[242,192,64]]],
    Archer: [[[.09,.22,.08],[-.2,0,.04],[0,0,0],[104,64,38]],[[.07,.36,.06],[-.105,.26,.03],[0,0,-.52],[150,96,54]],[[.07,.36,.06],[-.105,-.26,.03],[0,0,.52],[150,96,54]],[[.018,.86,.018],[-.01,0,.009],[0,0,0],[250,250,250]],[[.66,.035,.03],[.04,0,.075],[0,0,0],[242,192,64]],[[.1,.1,.04],[.39,0,.075],[0,0,.7854],[232,238,242]],[[.13,.04,.03],[-.27,.045,.075],[0,0,.6],[222,58,66]],[[.13,.04,.03],[-.27,-.045,.075],[0,0,-.6],[222,58,66]]],
    Wizard: [[[.84,.08,.14],[0,-.3,.07],[0,0,0],[104,54,160]],[[.48,.24,.12],[0,-.14,.06],[0,0,0],[172,104,238]],[[.5,.06,.13],[0,-.21,.065],[0,0,0],[242,192,64]],[[.32,.24,.1],[.03,.07,.05],[0,0,-.12],[172,104,238]],[[.18,.2,.08],[.1,.25,.04],[0,0,-.38],[172,104,238]],[[.1,.1,.07],[.2,.38,.035],[0,0,-.7],[172,104,238]],[[.09,.09,.02],[-.08,.02,.115],[0,0,.7854],[242,192,64]]],
    Knight: [[[.62,.48,.06],[0,.12,.03],[0,0,0],[52,96,190]],[[.44,.2,.06],[0,-.17,.03],[0,0,0],[52,96,190]],[[.3,.3,.06],[0,-.27,.03],[0,0,.7854],[52,96,190]],[[.08,.62,.02],[0,.03,.07],[0,0,0],[242,192,64]],[[.48,.08,.02],[0,.17,.07],[0,0,0],[242,192,64]],[[.66,.05,.07],[0,.37,.035],[0,0,0],[242,192,64]]],
    Tank: [[[.56,.6,.3],[0,-.04,.15],[0,0,0],[150,160,176]],[[.46,.1,.26],[0,.29,.13],[0,0,0],[150,160,176]],[[.46,.06,.02],[0,.08,.31],[0,0,0],[72,66,84]],[[.06,.28,.02],[0,-.1,.31],[0,0,0],[72,66,84]],[[.08,.16,.22],[0,.4,.11],[0,0,0],[222,58,66]],[[.05,.05,.02],[-.2,-.24,.31],[0,0,.7854],[232,238,242]],[[.05,.05,.02],[.2,-.24,.31],[0,0,.7854],[232,238,242]]],
    Vanguard: [[[.05,.86,.05],[-.14,-.06,.025],[0,0,0],[150,96,54]],[[.12,.12,.04],[-.14,.42,.02],[0,0,.7854],[232,238,242]],[[.38,.26,.03],[.07,.2,.015],[0,0,0],[222,58,66]],[[.18,.18,.03],[.25,.2,.015],[0,0,.7854],[222,58,66]],[[.38,.05,.01],[.07,.2,.035],[0,0,0],[242,192,64]]],
    Assassin: [[[.09,.42,.04],[-.0919,.0919,.02],[0,0,.7854],[232,238,242]],[[.064,.064,.04],[-.2404,.2404,.02],[0,0,1.5708],[232,238,242]],[[.26,.05,.06],[.0707,-.0707,.03],[0,0,.7854],[172,104,238]],[[.06,.18,.05],[.1556,-.1556,.025],[0,0,.7854],[72,66,84]],[[.09,.42,.04],[.0919,.0919,.04],[0,0,-.7854],[232,238,242]],[[.064,.064,.04],[.2404,.2404,.04],[0,0,0],[232,238,242]],[[.26,.05,.06],[-.0707,-.0707,.05],[0,0,-.7854],[172,104,238]],[[.06,.18,.05],[-.1556,-.1556,.045],[0,0,-.7854],[72,66,84]],[[.1,.1,.05],[0,-.36,.025],[0,0,.7854],[86,222,124]]],
    Berserker: [[[.07,.88,.06],[0,-.06,.03],[0,0,0],[150,96,54]],[[.24,.32,.04],[-.17,.24,.02],[0,0,0],[232,238,242]],[[.22,.22,.04],[-.29,.24,.02],[0,0,.7854],[232,238,242]],[[.24,.32,.04],[.17,.24,.02],[0,0,0],[232,238,242]],[[.22,.22,.04],[.29,.24,.02],[0,0,.7854],[232,238,242]],[[.06,.16,.01],[.2,.3,.045],[0,0,0],[222,58,66]],[[.12,.07,.07],[0,-.47,.035],[0,0,0],[222,58,66]]],
    Rogue: [[[.66,.74,.04],[0,.08,.02],[0,0,0],[72,66,84]],[[.32,.32,.04],[0,.42,.02],[0,0,.7854],[72,66,84]],[[.82,.26,.05],[0,.04,.065],[0,0,0],[172,104,238]],[[.14,.08,.02],[-.17,.05,.1],[0,0,0],[72,66,84]],[[.14,.08,.02],[.17,.05,.1],[0,0,0],[72,66,84]],[[.16,.06,.03],[-.44,-.08,.065],[0,0,.5],[172,104,238]],[[.16,.06,.03],[.44,-.08,.065],[0,0,-.5],[172,104,238]]],
    Alchemist: [[[.44,.44,.2],[0,-.18,.1],[0,0,0],[86,222,124]],[[.44,.44,.2],[0,-.18,.1],[0,0,.7854],[86,222,124]],[[.14,.26,.12],[0,.16,.06],[0,0,0],[200,236,246]],[[.18,.1,.14],[0,.33,.07],[0,0,0],[150,96,54]],[[.06,.13,.02],[-.1,-.08,.21],[0,0,0],[250,250,250]],[[.06,.06,.02],[.08,-.24,.21],[0,0,.7854],[250,250,250]]],
    Hunter: [[[.36,.28,.05],[0,-.17,.025],[0,0,0],[246,146,56]],[[.32,.32,.05],[0,-.17,.025],[0,0,.7854],[246,146,56]],[[.14,.18,.05],[-.3,.1,.025],[0,0,.35],[246,146,56]],[[.14,.18,.05],[-.11,.26,.025],[0,0,.1],[246,146,56]],[[.14,.18,.05],[.11,.26,.025],[0,0,-.1],[246,146,56]],[[.14,.18,.05],[.3,.1,.025],[0,0,-.35],[246,146,56]]],
    Cleric: [[[.06,.6,.05],[0,-.2,.025],[0,0,0],[150,96,54]],[[.34,.05,.06],[-.1061,.3761,.03],[0,0,.7854],[242,192,64]],[[.34,.05,.06],[.1061,.1639,.03],[0,0,.7854],[242,192,64]],[[.05,.35,.06],[-.1025,.1675,.03],[0,0,.7854],[242,192,64]],[[.05,.35,.06],[.1025,.3725,.03],[0,0,.7854],[242,192,64]],[[.06,.22,.02],[0,.27,.07],[0,0,0],[86,222,124]],[[.22,.06,.02],[0,.27,.07],[0,0,0],[86,222,124]]],
    Strength: [[[.62,.22,.24],[.0823,.2254,.12],[0,0,-.35],[150,160,176]],[[.1,.24,.26],[.0823,.2254,.13],[0,0,-.35],[72,66,84]],[[.07,.56,.06],[-.0411,-.1127,.03],[0,0,-.35],[150,96,54]],[[.09,.14,.08],[-.1166,-.3194,.04],[0,0,-.35],[72,66,84]]],
    Agility: [[[.24,.38,.14],[-.05,.1,.07],[0,0,0],[92,186,246]],[[.5,.16,.14],[.09,-.16,.07],[0,0,0],[92,186,246]],[[.52,.06,.15],[.09,-.27,.075],[0,0,0],[72,66,84]],[[.24,.07,.03],[-.27,.22,.155],[0,0,.5],[250,250,250]],[[.26,.07,.03],[-.3,.12,.155],[0,0,.2],[250,250,250]],[[.22,.07,.03],[-.28,.02,.155],[0,0,-.1],[250,250,250]]],
    Intelligence: [[[.46,.46,.3],[0,.1,.15],[0,0,0],[172,104,238]],[[.46,.46,.3],[0,.1,.15],[0,0,.7854],[172,104,238]],[[.08,.08,.02],[-.1,.2,.31],[0,0,.7854],[250,250,250]],[[.4,.08,.24],[0,-.24,.12],[0,0,0],[242,192,64]],[[.52,.06,.26],[0,-.32,.13],[0,0,0],[242,192,64]]],
    Defense: [[[.6,.48,.06],[0,.1,.03],[0,0,0],[150,160,176]],[[.42,.42,.06],[0,-.18,.03],[0,0,.7854],[150,160,176]],[[.64,.05,.07],[0,.35,.035],[0,0,0],[72,66,84]],[[.14,.14,.03],[0,.04,.075],[0,0,.7854],[232,238,242]]],
    Health: [[[.44,.44,.08],[0,-.08,.04],[0,0,.7854],[222,58,66]],[[.3,.3,.08],[-.15,.12,.04],[0,0,.7854],[222,58,66]],[[.3,.3,.08],[.15,.12,.04],[0,0,.7854],[222,58,66]],[[.07,.07,.02],[-.17,.16,.09],[0,0,.7854],[250,250,250]]],
    Vitality: [[[.42,.42,.08],[0,-.1,.04],[0,0,.7854],[86,222,124]],[[.38,.32,.08],[0,-.16,.04],[0,0,0],[86,222,124]],[[.24,.24,.08],[0,.14,.04],[0,0,.7854],[86,222,124]],[[.12,.12,.08],[0,.3,.04],[0,0,.7854],[86,222,124]],[[.06,.12,.02],[-.1,-.06,.09],[0,0,0],[250,250,250]]],
    Crown: [[[.7,.2,.08],[0,-.16,.04],[0,0,0],[242,192,64]],[[.2,.2,.06],[-.26,.04,.03],[0,0,.7854],[242,192,64]],[[.24,.24,.06],[0,.1,.03],[0,0,.7854],[242,192,64]],[[.2,.2,.06],[.26,.04,.03],[0,0,.7854],[242,192,64]],[[.1,.1,.02],[0,-.16,.09],[0,0,.7854],[222,58,66]]],
    Bars: [[[.16,.3,.06],[-.26,-.18,.03],[0,0,0],[222,58,66]],[[.16,.5,.06],[0,-.08,.03],[0,0,0],[92,186,246]],[[.16,.74,.06],[.26,.04,.03],[0,0,0],[86,222,124]],[[.78,.05,.07],[0,-.36,.035],[0,0,0],[150,160,176]]],
    Tree: [[[.28,.28,.06],[0,.26,.03],[0,0,.7854],[86,222,124]],[[.4,.4,.06],[0,.06,.03],[0,0,.7854],[86,222,124]],[[.5,.5,.06],[0,-.12,.03],[0,0,.7854],[86,222,124]],[[.1,.14,.08],[0,-.41,.04],[0,0,0],[150,96,54]]],
    Unknown: [[[.5,.5,.06],[0,0,.03],[0,0,.7854],[205,240,216]]],
}

var HostNodes = ["TorsoNode", "HeadMesh", "ArmRightMesh", "ArmLeftMesh", "LegRightMesh", "LegLeftMesh"]
var HostJoints = [[0, 0.75, 0], [0, 1.4375, 0], [-0.3125, 1.3125, 0], [0.3125, 1.3125, 0], [-0.125, 0.75, 0], [0.125, 0.75, 0]]
var GemSpin = {animation_length: 2.4, loop: true, bones: {TorsoNode: {rotation: {0: [0, 0, 0], 2.4: [0, 120, 0]}, position: {}}}}
for (let i = 0; i <= 8; i++) GemSpin.bones.TorsoNode.position[(i * 0.3).toFixed(1)] = [0, Math.round(Math.sin(i * Math.PI / 4) * 400) / 1000, 0]
for (let node of HostNodes.slice(1)) GemSpin.bones[node] = {rotation: {0: [0, 0, 0], 2.4: [0, 0, 0]}}

var Boards = {}
var Trees = {}
var Choices = []
var BoardTimer = null

function saveClassSkill(playerId,skillName) {
    api.setPlayerDbValue(playerId,"classSkill",api.getPlayerDbValue(playerId,"classSkill")+`|${skillName}`)
}

export function addClassSkill(playerId,skillName) {
    if (getClassSkill(playerId).length < MaxClassSkills) {
        saveClassSkill(playerId,skillName)
        return true
    }
    else {
        return false
    }
}

export function getClassSkill(playerId) {
    let skills = api.getPlayerDbValue(playerId,"classSkill").split("|")
    skills = skills.slice(1,skills.length)
    return skills
}

function buildTree(skills) {
    let names = Object.keys(skills)
    let kidsOf = (name) => names.filter(kid => (skills[kid].from ?? "") == name)
    let leavesOf = (name) => Math.max(1, kidsOf(name).reduce((sum, kid) => sum + leavesOf(kid), 0))
    let depthOf = (name) => kidsOf(name).reduce((most, kid) => Math.max(most, depthOf(kid) + 1), 0)
    let reach = Math.min(1, 0.45 + depthOf("") * 0.2)
    let nodes = []
    let grow = (name, depth, start, end, parent) => {
        let angle = (start + end) / 2
        let ring = reach * depth / (depth + depthOf(name))
        let node = {
            name,
            depth,
            parent,
            x: Math.cos(angle) * TreeWidth * ring,
            y: CoreHeight + Math.sin(angle) * TreeHeight * ring,
        }
        if (name) {
            let skill = skills[name]
            nodes.push(Object.assign(node, skill, {needs: {playerLevel: skill.level ?? 0, ...skill.needs}, cost: skill.cost ?? 0}))
        }
        let at = start
        for (let kid of kidsOf(name)) {
            let share = name ? (end - start) * leavesOf(kid) / leavesOf(name) : (end - start) / kidsOf(name).length
            grow(kid, depth + 1, at, at + share, node)
            at += share
        }
    }
    let start = kidsOf("").length > 1 ? Math.PI / 2 : 0
    grow("", 0, start, start + Math.PI * 2, null)
    return nodes.sort((a, b) => a.depth - b.depth)
}

for (let className in Classes) Trees[className] = buildTree(Classes[className])

for (let name in ClassChoices) {
    let choice = ClassChoices[name]
    Choices.push(Object.assign({name}, choice, {needs: {playerLevel: choice.level ?? 0, ...choice.needs}, cost: choice.cost ?? 0}))
}

function glyphBoxes(glyph) {
    let lit = glyph.split("").map(row => [row & 4, row & 2, row & 1])
    let boxes = []
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
        if (!lit[y][x]) continue
        let w = 1
        let h = 1
        while (lit[y][x + w]) w++
        while (lit[y + h]?.slice(x, x + w).every(on => on)) h++
        boxes.push([x, y, w, h])
        for (let j = y; j < y + h; j++) lit[j].fill(0, x, x + w)
    }
    return boxes
}

function textWidth(text, pixel) {
    return (text.length * 4 - 1) * pixel
}

function textParts(text, left, top, pixel, color) {
    let parts = []
    text.split("").forEach((letter, i) => {
        for (let [x, y, w, h] of glyphBoxes(Font[letter] ?? "00000")) {
            parts.push({x: left + (i * 4 + x + w / 2) * pixel, y: top - (y + h / 2) * pixel, lift: 0.03, size: [w * pixel, h * pixel, 0.012], color})
        }
    })
    return parts
}

function iconParts(name, x, y, scale, dim = 1) {
    return (Icons[name] ?? Icons.Unknown).map(([size, offset, rotation, color]) => ({
        x: x + offset[0] * scale,
        y: y + offset[1] * scale,
        lift: 0.024 + offset[2] * scale,
        size: size.map(v => v * scale),
        rotation,
        color: dimmed(color, dim),
    }))
}

function dimmed(color, amount) {
    return color.map(v => Math.round(v * amount))
}

function boxLook(width, height, color) {
    return {
        width, height, depth: 0.012,
        diffuseColor: color,
        emissiveColor: dimmed(color, 0.6),
        hideDist: 40,
    }
}

function boardPoint(board, x, y, lift) {
    let k = board.size
    return [0, 1, 2].map(i => board.center[i] + board.right[i] * x * k + board.up[i] * y * k + board.normal[i] * lift * k)
}

function moveBox(board, id, x, y, lift, height) {
    let [px, py, pz] = boardPoint(board, x, y, lift)
    api.setPosition(id, px, py - height * board.size / 2, pz)
}

function showOnlyTo(playerId, id) {
    api.setTargetedPlayerSettingForEveryone(id, "canSee", false, true)
    api.setOtherEntitySetting(playerId, id, "canSee", true)
}

function addBox(board, x, y, lift, width, height, color, turn = 0, list = board.boxes) {
    let k = board.size
    let id = api.attemptCreateMeshEntity("Box", boxLook(width * k, height * k, color), "")
    if (!id) return null
    moveBox(board, id, x, y, lift, height)
    api.setEntityRotation(id, -BoardTilt, board.yaw, turn)
    showOnlyTo(board.owner, id)
    list.push(id)
    return id
}

function hostTurn(board, [x, y, z] = [0, 0, 0]) {
    let [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)]
    let spin = [[c * e + d * b * f, d * b * e - c * f, a * d], [a * f, a * e, -b], [c * b * f - d * e, d * f + c * b * e, a * c]]
    let [nx, ny, nz] = [0, 1, 2].map(j => {
        let world = [0, 1, 2].map(i => board.right[i] * spin[0][j] + board.up[i] * spin[1][j] + board.normal[i] * spin[2][j])
        return [-world[0], -world[2], world[1]]
    })
    let pitch = Math.asin(Math.max(-1, Math.min(1, -nz[1])))
    if (Math.abs(nz[1]) > 0.99999) return [pitch, Math.atan2(-nx[2], nx[0]), 0]
    return [pitch, Math.atan2(nz[0], nz[2]), Math.atan2(nx[1], ny[1])]
}
//lil guys who hold up the whole thing!
function addHost(board, parts, list) {
    let id = api.attemptCreateMeshEntity("Person", {size: HostSize, pose: "sleeping", hideDist: 40}, "")
    if (!id) return null
    let middle = (key) => parts.reduce((sum, part) => sum + part[key], 0) / parts.length
    let root = boardPoint(board, middle("x"), middle("y"), -0.1 / board.size)
    let k = board.size / HostSize
    api.setPosition(id, root[0], root[1], root[2])
    showOnlyTo(board.owner, id)
    parts.forEach((part, i) => {
        let [dx, dy, dz] = boardPoint(board, part.x, part.y, part.lift).map((v, j) => v - root[j])
        let [jx, jy] = HostJoints[i]
        let offset = [-dx / HostSize - jx, -dz / HostSize - jy + 0.75, dy / HostSize - 0.75]
        let [width, height, depth] = part.size.map(v => v * k)
        let look = {width, height, depth, diffuseColor: part.color, emissiveColor: dimmed(part.color, 0.6)}
        let turn = String(part.rotation ?? 0)
        board.turns[turn] ??= hostTurn(board, part.rotation)
        api.updateEntityNodeMeshAttachment(id, HostNodes[i], "Box", look, offset, board.turns[turn])
    })
    list.push(id)
    return id
}

function addParts(board, parts, list = board.boxes, later = false) {
    for (let i = 0; i < parts.length; i += HostNodes.length) {
        let group = parts.slice(i, i + HostNodes.length)
        if (later) board.queue.push(() => addHost(board, group, list))
        else addHost(board, group, list)
    }
}

function paintGem(id, size, color) {
    let side = size / GemHost
    let look = {width: side, height: side, depth: side, diffuseColor: color, emissiveColor: dimmed(color, 0.7)}
    api.updateEntityNodeMeshAttachment(id, "TorsoNode", "Box", look, [0, 0, 0], [-0.6155, 0, Math.PI / 4])
}

function addGem(board, x, y, size, color, list = board.boxes) {
    let id = api.attemptCreateMeshEntity("Person", {size: GemHost, pose: "standing", hideDist: 40}, "")
    if (!id) return null
    let [px, py, pz] = boardPoint(board, x, y, size + 0.01)
    api.setPosition(id, px, py - 0.75 * GemHost, pz)
    showOnlyTo(board.owner, id)
    paintGem(id, size * board.size, color)
    api.animateEntity(id, GemSpin, 0, 1)
    list.push(id)
    return id
}

function upgradesOf(playerId) {
    return String(api.getPlayerDbValue(playerId, "skillUpgrades") ?? "").split("|").filter(name => name)}

export function ownsSkill(playerId, name) {
    return getClassSkill(playerId).includes(name) || upgradesOf(playerId).includes(name)}

function skillPoints(playerId) {
    return Number(api.getPlayerDbValue(playerId, "playerStatPoints")) || 0}

function addSkillPoints(playerId, amount) {
    api.setPlayerDbValue(playerId, "playerStatPoints", skillPoints(playerId) + amount)
    updatePlayerUI(playerId)}

function statPoints(playerId) {
    return Number(api.getPlayerDbValue(playerId, "playerStatPoints")) || 0}

function classPoints(playerId) {
    return Number(api.getPlayerDbValue(playerId, "playerClassPoints")) || 0}

function classOf(playerId) {
    return api.getPlayerDbValue(playerId, "class")}

function hasClass(playerId) {
    return !!ClassChoices[classOf(playerId)]}

export function giveClassPoint(playerId) {
    if (api.getPlayerDbValue(playerId, "playerClassPoints") === null && api.getPlayerDbValue(playerId, "playerLevel") >= ClassPointLevel) {
        api.setPlayerDbValue(playerId, "playerClassPoints", 1)
    }
}

export function getStat(playerId, name) {
    return Number(api.getPlayerDbValue(playerId, Stats[name].key)) || 0
}

export function statBonus(playerId, name) {
    let stat = Stats[name]
    let value = getStat(playerId, name)
    if (name == "Defense") return value / (value + stat.per)
    return Math.min(value * stat.per, stat.max ?? Infinity)
}

export function applyStats(playerId) {
    //you guys do the logic ight
    //strength
    //agility
    //intelligence
    //defense
    //health
    //vitality
}

function blocker(playerId, node) {
    let tree = Trees[classOf(playerId)] ?? []
    return tree.find(skill => ownsSkill(playerId, skill.name) && (skill.block?.includes(node.name) || node.block?.includes(skill.name)))}

function blockedBy(playerId, node) {
    if (!node.name || ownsSkill(playerId, node.name)) return null
    return blocker(playerId, node)?.name ?? blockedBy(playerId, node.parent)}

function skillProblem(playerId, node) {
    let blocked = blockedBy(playerId, node)
    if (blocked) return `Blocked by ${blocked}`
    if (node.from && !ownsSkill(playerId, node.from)) return `Unlock ${node.from} first`
    for (let key in node.needs) {
        if (api.getPlayerDbValue(playerId, key) < node.needs[key]) return `Needs ${key.replace("player", "")} ${node.needs[key]}`
    }
    if (!node.from && getClassSkill(playerId).length >= MaxClassSkills) return `All ${MaxClassSkills} ability slots are full`
    if (skillPoints(playerId) < node.cost) return "Not enough skill points :p"
    if (node.mana && api.getPlayerDbValue(playerId, "playerMana") < node.mana) return `Needs ${node.mana} mana`
    return null}

function nodeState(playerId, node) {
    if (ownsSkill(playerId, node.name)) return "unlocked"
    if (blockedBy(playerId, node)) return "blocked"
    return !node.from || ownsSkill(playerId, node.from) ? "ready" : "locked"}

function classProblem(playerId, choice) {
    if (hasClass(playerId) && choice.from != classOf(playerId)) return "Your class is picked for good"
    if (choice.from && choice.from != classOf(playerId)) return `Become a ${choice.from} first`
    for (let key in choice.needs) {
        if (api.getPlayerDbValue(playerId, key) < choice.needs[key]) return `Needs ${key.replace("player", "")} ${choice.needs[key]}`
    }
    if (classPoints(playerId) < choice.cost) return `Needs ${choice.cost} class point${choice.cost == 1 ? "" : "s"}`
    return null
}

function classState(playerId, choice) {
    let mine = classOf(playerId)
    if (choice.name == mine || hasClass(playerId) && choice.name == (ClassChoices[mine].from ?? mine)) return "unlocked"
    if (hasClass(playerId) && choice.from != mine) return "blocked"
    return classProblem(playerId, choice) ? "locked" : "ready"
}

function pageProblem(playerId, page) {
    if (page == "class") return null
    if (!hasClass(playerId)) return "Pick a class first"
    if (page == "skills" && !Trees[classOf(playerId)]) return `${classOf(playerId)} has no skills yet`
    return null
}

function clearSkills(playerId) {
    let owned = (Trees[classOf(playerId)] ?? []).filter(node => ownsSkill(playerId, node.name))
    let refund = owned.reduce((sum, node) => sum + node.cost, 0)
    api.setPlayerDbValue(playerId, "classSkill", "Keystone")
    api.setPlayerDbValue(playerId, "skillUpgrades", "")
    addSkillPoints(playerId, refund)
    return refund}

function repaint(board) {
    let k = board.size
    for (let node of board.nodes) {
        if (node.kind != "skill") continue
        let state = nodeState(board.owner, node)
        if (state == node.state || !node.box) continue
        node.state = state
        api.updateMeshEntity(node.box, "Box", boxLook(NodeSize * k, NodeSize * k, TreeColors[state]))
        api.updateMeshEntity(node.line, "Box", boxLook(node.length * k, LineWidth * k, TreeColors[state == "unlocked" ? "unlocked" : "line"])) }}

function plusColor(board) {
    return TreeColors[statPoints(board.owner) > 0 ? "ready" : "locked"]}

function paintPlus(board) {
    for (let node of board.nodes) {
        if (node.kind == "plus" && node.box) api.updateMeshEntity(node.box, "Box", boxLook(0.22 * board.size, 0.22 * board.size, plusColor(board)))}}

function drawCounters(board) {
    let playerId = board.owner
    let points = board.page == "class" ? classPoints(playerId) : board.page == "stats" ? statPoints(playerId) : skillPoints(playerId)
    let label = board.page + points
    if (label == board.counterLabel) return
    board.counterLabel = label
    board.counters.forEach(id => api.deleteMeshEntity(id))
    board.counters = []
    addParts(board, textParts(String(points), 1, HeaderHeight + 0.075, 0.03, TreeColors.text), board.counters)
    if (board.page == "stats") paintPlus(board)}

function tabX(i) {
    return -BoardWidth / 2 + 0.3 + i * 0.32}

function drawTabs(board, later = false) {
    board.tabs.forEach(id => api.deleteMeshEntity(id))
    board.tabs = []
    Tabs.forEach((tab, i) => addParts(board, iconParts(tab.icon, tabX(i), HeaderHeight, 0.22, pageProblem(board.owner, tab.page) ? 0.35 : 1), board.tabs, later))}

function drawStatValue(board, row) {
    for (let id of row.values) {
        api.deleteMeshEntity(id)
        board.boxes.splice(board.boxes.indexOf(id), 1)}
    row.values = []
    let text = String(getStat(board.owner, row.name))
    addParts(board, textParts(text, 1 - textWidth(text, 0.03), row.y + 0.075, 0.03, TreeColors.text), row.values)
    board.boxes.push(...row.values)}

function moveMarker(board) {
    let node = board.hover?.mark ? board.hover : board.selected
    if (!board.marker || node == board.markerOn) return
    board.markerOn = node
    if (node && node.mark.join() != board.markerSize.join()) {
        let [width, height, turn] = node.mark
        board.markerSize = node.mark
        api.updateMeshEntity(board.marker, "Box", boxLook(width * board.size, height * board.size, TreeColors.marker))
        api.setEntityRotation(board.marker, -BoardTilt, board.yaw, turn)}
    moveBox(board, board.marker, node ? node.x : 0, node ? node.y : 0, node ? node.mark[3] : -0.03, board.markerSize[1])}

function nodeColor(playerId, node) {
    if (node.kind == "skill") return TreeColors[nodeState(playerId, node)]
    if (node.kind == "class") return TreeColors[classState(playerId, node)]
    return TreeColors.text}

function skillName(playerId, node) {
    return {str: node.name, style: {color: `rgb(${nodeColor(playerId, node)})`, fontWeight: "bold"}}}

function hoverText(playerId, node) {
    if (node.kind == "tab") return node.label
    if (node.kind == "close") return "Close"
    if (node.kind == "plus") return [{str: `+1 ${node.name}`, style: {color: `rgb(${TreeColors[statPoints(playerId) > 0 ? "unlocked" : "ready"]})`, fontWeight: "bold"}}]
    if (node.kind == "stat") return [skillName(playerId, node), `  ${getStat(playerId, node.name)}`]
    if (node.kind == "class") return [skillName(playerId, node), node.from ? `  ${node.from} subclass` : "  Class"]
    return [skillName(playerId, node), `  Cost ${node.cost}`]}

function showDetails(board, note = "") {
    let playerId = board.owner
    let node = board.selected
    if (!node) return api.setClientOption(playerId, "middleTextLower", "")
    let tap = api.isMobile(playerId) ? "Tap" : "Click"
    let body = node.info
    let status = ""
    let good = true
    if (node.kind == "skill") {
        let problem = skillProblem(playerId, node)
        let owned = ownsSkill(playerId, node.name)
        body += `\nCost: ${node.cost} skill point${node.cost == 1 ? "" : "s"}${node.mana ? ` + ${node.mana} mana` : ""}`
        status = owned ? "Unlocked" : problem ?? `${tap} again to unlock`
        good = owned || !problem}

    if (node.kind == "class") {
        let problem = classProblem(playerId, node)
        let mine = classState(playerId, node) == "unlocked"
        if (node.from) body += `\nNeeds level ${node.needs.playerLevel} and ${node.cost} class point${node.cost == 1 ? "" : "s"}`
        status = mine ? "Your class" : problem ?? `${tap} again to pick ${node.name}. This is for good.`
        good = mine || !problem}

    if (node.kind == "stat") {
        body += `\nYou have ${getStat(playerId, node.name)}.`
        good = statPoints(playerId) > 0
        status = good ? `${tap} + to add a point` : "No stat points left"}

    let color = `rgb(${TreeColors[good ? "unlocked" : "ready"]})`
    api.setClientOption(playerId, "middleTextLower", [skillName(playerId, node), `\n${body}\n`, {str: status + note, style: {color}}])}

function setHover(board, node) {
    if (node == board.hover) return
    board.hover = node
    api.setClientOption(board.owner, "crosshairText", node ? hoverText(board.owner, node) : "")
    moveMarker(board)}

function unlockSkill(board, node) {
    let playerId = board.owner
    if (skillProblem(playerId, node) || !node.from && !addPlayerClassSkill(playerId, node.name)) {
        api.playSound(playerId, "hat", 1, 0.6)
        return showDetails(board)
    }
    if (node.from) api.setPlayerDbValue(playerId, "skillUpgrades", [...upgradesOf(playerId), node.name].join("|"))
    addSkillPoints(playerId, -node.cost)
    if (node.mana) usePlayerMana(playerId, node.mana)
    api.playSound(playerId, "magicAccent2", 1, 1)
    repaint(board)
    showDetails(board)
}

function chooseClass(board, node) {
    let playerId = board.owner
    if (classProblem(playerId, node)) {
        api.playSound(playerId, "hat", 1, 0.6)
        return showDetails(board)
    }
    let refund = clearSkills(playerId)
    if (node.from) api.setPlayerDbValue(playerId, "playerClassPoints", classPoints(playerId) - node.cost)
    api.setPlayerDbValue(playerId, "class", node.name)
    api.playSound(playerId, "magicAccent2", 1, 0.8)
    updatePlayerUI(playerId)
    setPlayerTag(playerId)
    drawTabs(board)
    showPage(board, "class")
    board.selected = board.nodes.find(other => other.name == node.name)
    showDetails(board, refund ? `. ${refund} skill point${refund == 1 ? "" : "s"} came back` : "")
}

function raiseStat(board, node) {
    let playerId = board.owner
    let stat = Stats[node.name]
    board.selected = node.row
    moveMarker(board)
    if (statPoints(playerId) < 1) {
        api.playSound(playerId, "hat", 1, 0.6)
        return showDetails(board)
    }
    let value = getStat(playerId, node.name) + 1
    awardPlayerStatPoint(playerId, -1)
    api.setPlayerDbValue(playerId, stat.key, value)
    setPlayerStat(playerId, stat.key, value)
    applyStats(playerId)
    api.playSound(playerId, "magicAccent2", 0.7, 1.3)
    drawStatValue(board, node.row)
    drawCounters(board)
    showDetails(board)
}

function pressSkill(board, node) {
    if (board.selected == node && !ownsSkill(board.owner, node.name)) return unlockSkill(board, node)
    board.selected = node
    api.playSound(board.owner, "hat", 0.7, 1.4)
    moveMarker(board)
    showDetails(board)
}

function pressClass(board, node) {
    if (board.selected == node && classState(board.owner, node) != "unlocked") return chooseClass(board, node)
    board.selected = node
    api.playSound(board.owner, "hat", 0.7, 1.4)
    moveMarker(board)
    showDetails(board)
}

function pressStat(board, node) {
    board.selected = node
    api.playSound(board.owner, "hat", 0.7, 1.4)
    moveMarker(board)
    showDetails(board)
}

function pressTab(board, node) {
    let problem = pageProblem(board.owner, node.page)
    if (problem) {
        api.playSound(board.owner, "hat", 1, 0.6)
        return api.setClientOption(board.owner, "middleTextLower", [{str: problem, style: {color: `rgb(${TreeColors.ready})`}}])
    }
    if (node.page == board.page) return
    api.playSound(board.owner, "hat", 0.7, 1.1)
    showPage(board, node.page)
}

function aimOnBoard(board) {
    let {camPos, dir} = api.getPlayerFacingInfo(board.owner)
    let dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    let toBoard = board.center.map((v, i) => v - camPos[i])
    let facing = dot(dir, board.normal)
    if (facing >= 0) return null
    let distance = dot(toBoard, board.normal) / facing
    let hit = dir.map((v, i) => v * distance - toBoard[i])
    let x = dot(hit, board.right) / board.size
    let y = dot(hit, board.up) / board.size
    return distance > 0 && Math.abs(x) <= BoardWidth / 2 && Math.abs(y) <= BoardHeight / 2 ? [x, y] : null
}

function nodeAt(board, spot) {
    return spot && board.nodes.find(node => Math.abs(node.x - spot[0]) < node.w / 2 && Math.abs(node.y - spot[1]) < node.h / 2)
}

function pressBoard(board, spot) {
    let node = nodeAt(board, spot)
    if (!node) return null
    if (node.kind == "close") closeTree(board.owner)
    if (node.kind == "tab") pressTab(board, node)
    if (node.kind == "skill") pressSkill(board, node)
    if (node.kind == "class") pressClass(board, node)
    if (node.kind == "stat") pressStat(board, node)
    if (node.kind == "plus") raiseStat(board, node)
    return node
}

function planBoard(board) {
    let wide = BoardWidth / 2
    let tall = BoardHeight / 2
    let rim = 0.08
    let divider = HeaderHeight - 0.18
    let add = (x, y, lift, width, height, color, turn = 0) => board.queue.push(() => addBox(board, x, y, lift, width, height, color, turn, board.frame))
    add(0, 0, 0, BoardWidth, BoardHeight, TreeColors.board)
    add(0, tall, 0.01, BoardWidth + rim, rim, TreeColors.rim)
    add(0, -tall, 0.01, BoardWidth + rim, rim, TreeColors.rim)
    add(wide, 0, 0.01, rim, BoardHeight + rim, TreeColors.rim)
    add(-wide, 0, 0.01, rim, BoardHeight + rim, TreeColors.rim)
    for (let x of [-wide, wide]) for (let y of [-tall, tall]) add(x, y, 0.015, 0.13, 0.13, TreeColors.stud, Math.PI / 4)
    add(0, divider, 0.01, BoardWidth - 0.3, 0.012, TreeColors.rim)
    add(0, divider, 0.015, 0.08, 0.08, TreeColors.stud, Math.PI / 4)
    add(wide - 0.22, HeaderHeight, 0.03, 0.17, 0.03, TreeColors.ready, Math.PI / 4)
    add(wide - 0.22, HeaderHeight, 0.031, 0.17, 0.03, TreeColors.ready, -Math.PI / 4)
    board.queue.push(() => {
        let i = Tabs.findIndex(tab => tab.page == board.page)
        board.tabMark = addBox(board, tabX(i), HeaderHeight, 0.006, 0.31, 0.31, TreeColors.rim, 0, board.frame)
    })
    Tabs.forEach((tab, i) => {
        add(tabX(i), HeaderHeight, 0.012, 0.26, 0.26, TreeColors.decor)
        board.tabNodes.push({kind: "tab", page: tab.page, label: tab.label, x: tabX(i), y: HeaderHeight, w: 0.3, h: 0.3})
    })
    board.tabNodes.push({kind: "close", x: wide - 0.22, y: HeaderHeight, w: 0.36, h: 0.3})
    drawTabs(board, true)
    board.queue.push(() => {
        board.gem = addGem(board, 0.9, HeaderHeight, 0.09, Tabs.find(tab => tab.page == board.page).gem, board.frame)
    })
}

function planSkills(board) {
    let add = (...piece) => board.queue.push(() => addBox(board, ...piece))
    board.nodes.push(...Trees[classOf(board.owner)].map(node => ({...node, kind: "skill", w: NodeReach * 2, h: NodeReach * 2, mark: [NodeSize + 0.07, NodeSize + 0.07, Math.PI / 4, 0.02]})))
    add(0, CoreHeight, 0.008, 0.6, 0.6, TreeColors.decor, Math.PI / 4)
    add(0, CoreHeight, 0.02, 0.26, 0.26, TreeColors.rim, Math.PI / 4)
    board.queue.push(() => addGem(board, 0, CoreHeight, 0.12, TreeColors.unlocked))
    for (let node of board.nodes) {
        if (node.kind != "skill") continue
        let fromX = node.parent.x
        let fromY = node.parent.y
        node.length = Math.hypot(node.x - fromX, node.y - fromY)
        board.queue.push(() => {
            node.state = nodeState(board.owner, node)
            let color = node.state == "unlocked" ? TreeColors.unlocked : TreeColors.line
            node.line = addBox(board, (node.x + fromX) / 2, (node.y + fromY) / 2, 0.01, node.length, LineWidth, color, Math.atan2(node.y - fromY, fromX - node.x))
            node.box = addBox(board, node.x, node.y, 0.03, NodeSize, NodeSize, TreeColors[node.state], Math.PI / 4)
        })
    }
}

function planStats(board) {
    let add = (...piece) => board.queue.push(() => addBox(board, ...piece))
    Object.keys(Stats).forEach((name, i) => {
        let y = 0.6 - i * 0.3
        let row = {kind: "stat", name, info: Stats[name].info, x: 0.04, y, w: 3.2, h: 0.28, mark: [3.28, 0.32, 0, 0.004], values: []}
        let plus = {kind: "plus", name, row, x: 1.08, y, w: 0.96, h: 0.28}
        board.nodes.push(plus, row)
        add(0.04, y, 0.008, 3.2, 0.24, i % 2 ? TreeColors.plate : TreeColors.decor)
        addParts(board, [...iconParts(name, -1.4, y, 0.22), ...textParts(name.toUpperCase(), -1.2, y + 0.07, 0.028, TreeColors.text)], board.boxes, true)
        board.queue.push(() => drawStatValue(board, row))
        board.queue.push(() => {
            plus.box = addBox(board, 1.36, y, 0.012, 0.22, 0.22, plusColor(board))
        })
        add(1.36, y, 0.018, 0.16, 0.16, TreeColors.board)
        add(1.36, y, 0.024, 0.11, 0.03, TreeColors.text)
        add(1.36, y, 0.025, 0.03, 0.11, TreeColors.text)
    })
}

function planClasses(board) {
    let playerId = board.owner
    let add = (...piece) => board.queue.push(() => addBox(board, ...piece))
    let bases = Choices.filter(choice => !choice.from)
    bases.forEach((base, i) => {
        let middle = (i - (bases.length - 1) / 2) * 1.13
        let state = classState(playerId, base)
        let dim = state == "blocked" ? 0.35 : 1
        let name = base.name.toUpperCase()
        let subs = Choices.filter(choice => choice.from == base.name)
        board.nodes.push({...base, kind: "class", x: middle, y: 0.47, w: 1.02, h: 0.56, mark: [1.08, 0.62, 0, 0.004]})
        add(middle, 0.47, 0.01, 1.02, 0.56, TreeColors[state])
        add(middle, 0.47, 0.015, 0.96, 0.5, TreeColors.plate)
        addParts(board, [...iconParts(base.name, middle, 0.575, 0.3, dim), ...textParts(name, middle - textWidth(name, 0.026) / 2, 0.38, 0.026, dimmed(TreeColors.text, dim))], board.boxes, true)
        if (subs.length) {
            let bottom = -0.03 - (subs.length - 1) * 0.36
            add(middle - 0.48, (0.19 + bottom) / 2, 0.01, LineWidth, 0.19 - bottom, TreeColors[state == "unlocked" ? "unlocked" : "line"])
        }
        subs.forEach((sub, r) => {
            let y = -0.03 - r * 0.36
            let subState = classState(playerId, sub)
            let subDim = subState == "blocked" ? 0.35 : 1
            board.nodes.push({...sub, kind: "class", x: middle + 0.1, y, w: 0.9, h: 0.3, mark: [0.96, 0.36, 0, 0.004]})
            add(middle - 0.415, y, 0.01, 0.13, LineWidth, TreeColors[subState == "unlocked" ? "unlocked" : "line"])
            add(middle + 0.1, y, 0.01, 0.9, 0.3, TreeColors[subState])
            add(middle + 0.1, y, 0.015, 0.84, 0.24, TreeColors.plate)
            addParts(board, [...iconParts(sub.name, middle - 0.21, y, 0.2, subDim), ...textParts(sub.name.toUpperCase(), middle - 0.07, y + 0.04, 0.016, dimmed(TreeColors.text, subDim))], board.boxes, true)
        })
    })
}

function showPage(board, page) {
    let tab = Tabs.find(tab => tab.page == page)
    board.boxes.forEach(id => api.deleteMeshEntity(id))
    board.boxes = []
    board.page = page
    board.nodes = board.tabNodes.slice()
    board.hover = null
    board.selected = null
    board.marker = null
    board.markerOn = null
    board.markerSize = [0.2, 0.2, 0, 0]
    board.counterLabel = null
    giveClassPoint(board.owner)
    if (board.tabMark) moveBox(board, board.tabMark, tabX(Tabs.indexOf(tab)), HeaderHeight, 0.006, 0.31)
    if (board.gem) paintGem(board.gem, 0.09 * board.size, tab.gem)
    addParts(board, textParts(tab.title, -textWidth(tab.title, 0.03) / 2, HeaderHeight + 0.075, 0.03, TreeColors.text), board.boxes, true)
    if (page == "class") planClasses(board)
    if (page == "stats") planStats(board)
    if (page == "skills") planSkills(board)
    board.queue.push(() => {
        board.marker = addBox(board, 0, 0, -0.03, 0.2, 0.2, TreeColors.marker)
    })
    api.setClientOption(board.owner, "crosshairText", "")
    api.setClientOption(board.owner, "middleTextLower", "")
}

function openTree(playerId, page = "skills") {
    closeTree(playerId)
    let {camPos, moveHeading} = api.getPlayerFacingInfo(playerId)
    let forward = [Math.sin(moveHeading), 0, Math.cos(moveHeading)]
    let wall = api.raycastForBlock(camPos, forward)
    let room = wall ? Math.hypot(wall.position[0] + 0.5 - camPos[0], wall.position[2] + 0.5 - camPos[2]) - 0.9 : BoardDistance
    let distance = Math.min(BoardDistance, Math.max(1, room))
    let lean = [Math.sin(BoardTilt), Math.cos(BoardTilt)]
    let board = {
        owner: playerId,
        yaw: moveHeading,
        size: distance / BoardDistance,
        center: camPos.map((v, i) => v + forward[i] * distance),
        right: [forward[2], 0, -forward[0]],
        up: [forward[0] * lean[0], lean[1], forward[2] * lean[0]],
        normal: [-forward[0] * lean[1], lean[0], -forward[2] * lean[1]],
        nodes: [],
        tabNodes: [],
        frame: [],
        boxes: [],
        counters: [],
        tabs: [],
        queue: [],
        turns: {},
        lastClick: 0,
    }
    Boards[playerId] = board
    planBoard(board)
    showPage(board, pageProblem(playerId, page) ? "class" : page)
    if (!BoardTimer) BoardTimer = setInterval(updateBoards, 50)
}

function removeBoard(playerId) {
    let board = Boards[playerId]
    if (!board) return false
    board.frame.concat(board.boxes, board.counters, board.tabs).forEach(id => api.deleteMeshEntity(id))
    delete Boards[playerId]
    if (!Object.keys(Boards).length) {
        clearInterval(BoardTimer)
        BoardTimer = null
    }
    return true
}

function closeTree(playerId) {
    if (!removeBoard(playerId)) return
    api.setClientOption(playerId, "crosshairText", "")
    api.setClientOption(playerId, "middleTextLower", "")
}

function updateBoard(board, pieces) {
    let playerId = board.owner
    if (!api.getPlayerIds().includes(playerId)) return removeBoard(playerId)
    for (let i = 0; i < pieces && board.queue.length; i++) board.queue.shift()()
    if (board.queue.length) return
    let [x, y, z] = api.getPosition(playerId)
    if (Math.hypot(x - board.center[0], y - board.center[1], z - board.center[2]) > WalkAwayDistance) return closeTree(playerId)
    setHover(board, nodeAt(board, aimOnBoard(board)) ?? null)
    moveMarker(board)
    drawCounters(board)
}

function updateBoards() {
    let building = Object.values(Boards).filter(board => board.queue.length).length
    let pieces = Math.max(2, Math.ceil(PiecesPerTick / Math.max(1, building)))
    for (let playerId in Boards) updateBoard(Boards[playerId], pieces)
}

Tabs.forEach((tab, i) => {
    api.createShopItem(TreeTab, tab.shop, {
        image: tab.image, imageColour: "white", cost: 0,
        customTitle: tab.label,
        description: tab.info,
        sell: false, buyButtonText: "Open",
        sortPriority: Tabs.length - i,
    })
})
api.configureShopCategory(TreeTab, {customTitle: TreeTab, sortPriority: 900})

export function skillTreeOnPlayerJoin() {}

export function skillTreeOnPlayerBoughtShopItem(playerId, categoryKey, itemKey) {
    if (categoryKey != TreeTab) return false
    let tab = Tabs.find(tab => tab.shop == itemKey) ?? Tabs[Tabs.length - 1]
    let problem = pageProblem(playerId, tab.page)
    api.openShop(playerId, true)
    openTree(playerId, tab.page)
    if (problem) api.setClientOption(playerId, "middleTextLower", [{str: problem, style: {color: `rgb(${TreeColors.ready})`}}])
    return true
}

export function skillTreeOnPlayerClick(playerId, wasAltClick) {
    let board = Boards[playerId]
    if (!board || wasAltClick) return false
    let spot = aimOnBoard(board)
    if (!spot) return false
    let time = api.now()
    if (time - board.lastClick < ClickGap || board.queue.length) return true
    board.lastClick = time
    if (!pressBoard(board, spot) && api.isMobile(playerId)) setTimeout(() => {
        if (Boards[playerId] == board) pressBoard(board, aimOnBoard(board))
    }, 100)
    return true
}

export function skillTreeOnPlayerLeave(playerId) {
    removeBoard(playerId)
}

//testing - can be removed when finished
export function resetPlayer(playerId) {
    clearSkills(playerId)
    resetPlayerClass(playerId)
    for (let name in Stats) {
        awardPlayerStatPoint(playerId, getStat(playerId, name))
        api.setPlayerDbValue(playerId, Stats[name].key, 0)
        setPlayerStat(playerId, Stats[name].key, 0)
    }
    api.setPlayerDbValue(playerId, "playerClassPoints", api.getPlayerDbValue(playerId, "playerLevel") >= ClassPointLevel ? 1 : 0)
    applyStats(playerId)
    updatePlayerUI(playerId)
    setPlayerTag(playerId)
}

//testing - can be removed when finished
export function skillTreePlayerCommand(playerId, cmd) {
    let [word, value, amount] = cmd.split(" ")
    if (!["tree", "treeclass", "treepoints", "treestats", "treeset", "treereset"].includes(word) || !TreeTesters.includes(api.getEntityName(playerId))) return false
    closeTree(playerId)
    if (word == "tree") openTree(playerId, Tabs.some(tab => tab.page == value) ? value : "skills")
    if (word == "treeclass") api.setPlayerDbValue(playerId, "class", value)
    if (word == "treepoints") addSkillPoints(playerId, Number(value))
    if (word == "treestats") awardPlayerStatPoint(playerId, Number(value))
    if (word == "treeset") api.setPlayerDbValue(playerId, value, Number(amount))
    if (word == "treereset") resetPlayer(playerId)
    return true
}

function hookCallback(name, handler) {
    let game = globalThis[name]
    let hooked = (...args) => handler(...args) || game?.(...args)
    try {
        Object.defineProperty(globalThis, name, {get: () => hooked, set: (callback) => { game = callback }, configurable: true})
    }
    catch {
        setTimeout(() => {
            game = globalThis[name]
            globalThis[name] = hooked
        }, 0)
    }
}

hookCallback("onPlayerClick", skillTreeOnPlayerClick)
hookCallback("onPlayerBoughtShopItem", skillTreeOnPlayerBoughtShopItem)
hookCallback("playerCommand", skillTreePlayerCommand)
//the End :D
// :pray: holy cookery T-T 10/10