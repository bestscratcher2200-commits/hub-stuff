// licensed under GPL 3.0 (2025, 2026) Tridentify
// you may redistribute this under the SAME license

// LAST UPDATED: 17-5-2026

validPlants = [
    "Pine Sapling",
    "Maple Sapling",
    "Dangling Vine"
];

// This variant tracks active growth by coordinate, not by player.
// Entries remain in memory across a player leaving, not across code reloads.
var plantQueue = [], plantQueued = Object.create(null);
var MAX_PLANTS = 1024, PLANTS_PER_TICK = 64;

growthStages = {
    "Pine Sapling": {
        ingameName: "Pinecone",
        stage_0: "Pine Sapling",
        stage_1: "Pine Leaves",
        stage_2: "Pine Cone Leaves",
        timeTakenPerStage: 2000
    },
    "Maple Sapling": {
        ingameName: "Applebush",
        stage_0: "Maple Sapling",
        stage_1: "Maple Leaves",
        stage_2: "Fruity Maple Leaves",
        timeTakenPerStage: 2000
    },
    "Dangling Vine": {
        ingameName: "Watermelon Plant",
        stage_0: "Dangling Vine",
        stage_1: "Dangling Vine",
        stage_2: "Green Glass",
        stage_3: "Watermelon",
        timeTakenPerStage: 15000
    }
};

harvestTypes = {
    "Fruity Maple Leaves": {
        ingameName: "Applebush",
        droppedItem: "Apple",
        isSingleUse: false,
        trueBlock: "Maple Sapling",
        resetStage: 1,
        harvestCooldown: 1000
    },
    "Pine Cone Leaves": {
        ingameName: "Pinecone",
        droppedItem: "Fallen Pine Cone",
        isSingleUse: false,
        trueBlock: "Pine Sapling",
        resetStage: 1,
        harvestCooldown: 1000
    },
    "Watermelon": {
        ingameName: "Watermelon Plant",
        droppedItem: "Watermelon",
        isSingleUse: false,
        trueBlock: "Dangling Vine",
        resetStage: 2,
        harvestCooldown: 4000
    }
};

function plantKey(x,y,z) { return x + ',' + y + ',' + z; }
function plantValidPos(x,y,z) {
    return Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(z);
}
function plantQueueAt(x,y,z) {
    let key=plantKey(x,y,z);
    if (plantQueued[key]) return true;
    if (plantQueue.length >= MAX_PLANTS) return false;
    plantQueued[key]=true; plantQueue.push([x,y,z]); return true;
}
function plantUnqueueAt(x,y,z) {
    let key=plantKey(x,y,z);
    if (!plantQueued[key]) return;
    delete plantQueued[key];
    // Remove the old job before allowing the coordinate to be queued again.
    plantQueue=plantQueue.filter(pos => plantKey(...pos)!==key);
}
function plantData(type, stage, delay) {
    let config=growthStages[type];
    return {cropData:{growthStage:stage, nextStageGrowthTime:api.now()+delay,
        nextStage:config['stage_'+(stage+1)],plantType:type}};
}

onPlayerChangeBlock = (pId,x,y,z,fromBlock,toBlock) => {
    if (!plantValidPos(x,y,z)) return;
    // This is a before-commit callback. Drop any old job on notification;
    // cancellation later in the engine can leave the former plant untracked.
    plantUnqueueAt(x,y,z);
    if (!validPlants.includes(toBlock)) return;
    let cfg=growthStages[toBlock];
    if (!cfg || cfg.stage_0!==toBlock || typeof cfg.stage_1!=='string' ||
        !Number.isFinite(cfg.timeTakenPerStage) || cfg.timeTakenPerStage<=0) return;
    if (!plantQueueAt(x,y,z)) return;
    try {
        // A targeted write here is required before attaching block data.
        // No unrelated block changes are performed.
        api.setBlock(x,y,z,toBlock);
        api.setBlockData(x,y,z,plantData(toBlock,0,cfg.timeTakenPerStage));
    } catch (e) { plantUnqueueAt(x,y,z); }
};

// No join/leave callbacks: growing jobs are not tied to a player.
tick = () => {
    let budget=Math.min(PLANTS_PER_TICK,plantQueue.length);
    for(let i=0;i<budget;i++) {
        let pos=plantQueue.shift(), key=plantKey(...pos);
        delete plantQueued[key];
        try {
            let data=api.getBlockData(...pos)?.cropData;
            let cfg=data && growthStages[data.plantType];
            if (!cfg || !Number.isInteger(data.growthStage) || data.growthStage<0 ||
                !Number.isFinite(data.nextStageGrowthTime) || !Number.isFinite(cfg.timeTakenPerStage) ||
                cfg.timeTakenPerStage<=0 || typeof cfg['stage_'+data.growthStage]!=='string') continue;
            if (api.getBlock(...pos)!==cfg['stage_'+data.growthStage]) continue;
            let next=cfg['stage_'+(data.growthStage+1)];
            if (typeof next!=='string') continue; // retain mature block data for harvesting
            if (api.now()<data.nextStageGrowthTime) { plantQueueAt(...pos); continue; }
            api.setBlock(pos,next);
            api.setBlockData(...pos,plantData(data.plantType,data.growthStage+1,cfg.timeTakenPerStage));
            if (typeof cfg['stage_'+(data.growthStage+2)]==='string') plantQueueAt(...pos);
        } catch (e) {
            // Fail closed: do not blindly overwrite an unreadable block later.
        }
    }
};

onPlayerAttemptAltAction = (pId,x,y,z,block) => {
    if (!plantValidPos(x,y,z) || !Object.prototype.hasOwnProperty.call(harvestTypes,block)) return;
    let h=harvestTypes[block],data;
    try { data=api.getBlockData(x,y,z)?.cropData; } catch (e) { return; }
    let cfg=data && growthStages[data.plantType];
    if (!cfg || data.plantType!==h.trueBlock || cfg['stage_'+data.growthStage]!==block ||
        typeof cfg['stage_'+(data.growthStage+1)]==='string') return;
    try { if (api.getBlock(x,y,z)!==block) return; } catch (e) { return; }
    if (h.isSingleUse) {
        api.setBlock(x,y,z,'Air');
        plantUnqueueAt(x,y,z);
    } else {
        let stage=h.resetStage, reset=cfg['stage_'+stage];
        if (!Number.isInteger(stage) || typeof reset!=='string' || typeof cfg['stage_'+(stage+1)]!=='string' ||
            !Number.isFinite(cfg.timeTakenPerStage) || cfg.timeTakenPerStage<=0 ||
            !Number.isFinite(h.harvestCooldown) || h.harvestCooldown<0) return;
        if (!plantQueueAt(x,y,z)) return;
        try {
            api.setBlock(x,y,z,reset);
            api.setBlockData(x,y,z,plantData(data.plantType,stage,cfg.timeTakenPerStage+h.harvestCooldown));
        } catch(e) { plantUnqueueAt(x,y,z); return; }
    }
    api.createItemDrop(x+0.5,y+1.5,z+0.5,h.droppedItem,1,false);
    return 'preventAction';
};
