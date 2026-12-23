const BIN_NAME = "Bin";
let binPending = {};
let binMeshIds = new Set();

function binProcessRequests() {
    let raw = null;
    try { raw = api.getLobbyDbValue("binRequests"); } catch (e) {}
    if (!raw || raw === "[]") return;
    try { api.setLobbyDbValue("binRequests", "[]"); } catch (e) {}
    let list = [];
    try { list = JSON.parse(raw); } catch (e) { list = []; }
    for (const r of list) {
        if (!r) continue;
        if (r.type === "register" && r.id) binMeshIds.add(r.id);
        else if (r.type === "unregister" && r.id) binMeshIds.delete(r.id);
        else if (r.type === "clear") binMeshIds.clear();
    }
}

export function binTick() {
    binProcessRequests();
}

function isBinTarget(block, targetEId) {
    if (block && block === BIN_NAME) return true;
    if (targetEId && binMeshIds.has(targetEId)) return true;
    return false;
}

function binDelete(playerId, req, num) {
    try {
        if (num >= req.maxAmount) {
            api.setItemSlot(playerId, req.slotIndex, "Air", 0);
        } else {
            api.removeItemName(playerId, req.itemName, num);
        }
        api.sendMessage(playerId, "Deleted " + req.displayName + " x" + num, { color: "lime" });
    } catch (e) {
        api.sendMessage(playerId, "Failed to delete item.", { color: "red" });
    }
}

export function binOnPlayerAttemptAltAction(playerId, x, y, z, block, targetEId) {
    if (!isBinTarget(block, targetEId)) return false;

    const held = api.getHeldItem(playerId);
    if (!held || !held.name) return false;
    if (held.name === BIN_NAME) return false;

    const slotIdx = api.getSelectedInventorySlotI(playerId);
    const amt = (held.amount !== null && held.amount !== undefined) ? held.amount : 1;
    const displayName = (held.attributes && held.attributes.customDisplayName) || held.name;

    const options = [1, 5, 10, 25, 50];
    const filtered = options.filter(n => n < amt);

    if (filtered.length === 0) {
        binSendSingle(playerId, held.name, displayName, slotIdx, amt);
        return true;
    }

    binAskAmount(playerId, held.name, displayName, amt, slotIdx, filtered, 0);
    return true;
}

function binSendSingle(playerId, itemName, displayName, slotIdx, amt) {
    const reqId = api.addUiRequest(playerId, {
        type: "standard",
        title: "Delete " + displayName + (amt > 1 ? " x" + amt : "") + "?",
        acceptText: "Delete",
        denyText: "Cancel"
    }, 15000);
    binPending[reqId] = {
        playerId: playerId,
        itemName: itemName,
        displayName: displayName,
        maxAmount: amt,
        slotIndex: slotIdx,
        simple: true,
        forceAll: true
    };
}

function binAskAmount(playerId, itemName, displayName, amt, slotIdx, options, idx) {
    if (idx >= options.length) {
        const reqId = api.addUiRequest(playerId, {
            type: "standard",
            title: "Delete ALL " + displayName + " x" + amt + "?",
            acceptText: "Delete All",
            denyText: "Cancel"
        }, 15000);
        binPending[reqId] = {
            playerId: playerId,
            itemName: itemName,
            displayName: displayName,
            maxAmount: amt,
            slotIndex: slotIdx,
            simple: true,
            forceAll: true
        };
        return;
    }

    const n = options[idx];
    const reqId = api.addUiRequest(playerId, {
        type: "standard",
        title: "Delete " + n + " " + displayName + "? (You have " + amt + ")",
        acceptText: "Yes",
        denyText: "No"
    }, 15000);
    binPending[reqId] = {
        playerId: playerId,
        itemName: itemName,
        displayName: displayName,
        maxAmount: amt,
        slotIndex: slotIdx,
        simple: false,
        stepAmount: n,
        nextIdx: idx + 1,
        options: options
    };
}

export function binOnUiRequestResponded(playerId, uiRequestId, response) {
    const req = binPending[uiRequestId];
    if (!req || req.playerId !== playerId) return;
    delete binPending[uiRequestId];

    const accepted = (response === "accept" || response === "yes" || response === true || response === 1);

    if (req.simple) {
        if (accepted) {
            binDelete(playerId, req, req.forceAll ? req.maxAmount : 1);
        } else {
            api.sendMessage(playerId, "Cancelled.", { color: "gray" });
        }
        return;
    }

    if (accepted) {
        binDelete(playerId, req, req.stepAmount);
    } else {
        binAskAmount(playerId, req.itemName, req.displayName, req.maxAmount, req.slotIndex, req.options, req.nextIdx);
    }
}
