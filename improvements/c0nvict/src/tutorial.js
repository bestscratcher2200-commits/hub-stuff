const TUTORIAL_STEPS = [
    { target: [121, -173, 430], colour: "gold", text: "1 / 8 Follow the arrow to the Board.\nClick it to teleport to the Main Island!" },
    { target: [22, -172, 20], colour: "lime", text: "2 / 8 Follow the arrow to the Code Block.\nClick it to equip your Armor." },
    { target: [-42, -174, 19], colour: "red", text: "3 / 8 Follow the arrow to the first island." },
    { target: [-44, -172, 18], colour: "yellow", text: "4 / 8 Click the Code Block to spawn mobs!" },
    { target: [-44, -172, 18], colour: "yellow", text: "5 / 8 Kill 3 mobs to earn coins.\nKills: 0/3", checkDist: false },
    { target: [19, -174, 17], colour: "aqua", text: "6 / 8 Great job!\nFollow the arrow to return to the center island." },
    { target: [36, -174, 17], colour: "orange", text: "7 / 8 Follow the arrow to the shop.\nBuy a key to open a crate!" },
    { target: [13, -172, 22], colour: "purple", text: "8 / 8 Click the Code Block to teleport\nto the Boss Arena!" }
];

let playerTutorialState = {};
let playerMobKills = {};

export function startTutorial(playerId) {
    playerTutorialState[playerId] = 0;
    playerMobKills[playerId] = 0;
    updateTutorialText(playerId, 0);
}

function updateTutorialText(playerId, stepIndex) {
    if (stepIndex >= TUTORIAL_STEPS.length) {
        api.setClientOption(playerId, "groundArrowPath", null);
        api.setClientOption(playerId, "middleTextLower", "");
        api.sendMessage(playerId, "Congratulations! You have completed the tutorial.", { color: "lime" });

        api.setPlayerDbValue(playerId, "tutorial_completed", 1);
        return;
    }

    const currentStep = TUTORIAL_STEPS[stepIndex];

    api.setClientOption(playerId, "middleTextLower", [
        {
            str: currentStep.text,
            style: { color: "white", fontWeight: "bold", fontSize: "1.2em" }
        }
    ]);

    if (stepIndex === 4) {
        playerMobKills[playerId] = 0;
    }
}

export function onTutorialMobKilled(playerId) {
    const stepIndex = playerTutorialState[playerId];

    if (stepIndex === 4) {
        playerMobKills[playerId]++;
        const kills = playerMobKills[playerId];

        if (kills >= 3) {
            playerTutorialState[playerId] = 5;
            updateTutorialText(playerId, 5);
        } else {
            api.setClientOption(playerId, "middleTextLower", [
                {
                    str: `5 / 8 Kill 3 mobs to earn coins.\nKills: ${kills}/3`,
                    style: { color: "white", fontWeight: "bold", fontSize: "1.2em" }
                }
            ]);
        }
    }
}

export function tickTutorial() {
    const pids = api.getPlayerIds();

    for (const pId of pids) {
        const stepIndex = playerTutorialState[pId];

        if (stepIndex !== undefined && stepIndex < TUTORIAL_STEPS.length) {
            const currentStep = TUTORIAL_STEPS[stepIndex];

            api.setClientOption(pId, "groundArrowPath", {
                target: currentStep.target,
                colour: currentStep.colour
            });

            if (currentStep.checkDist === false) continue;

            const pPos = api.getPosition(pId);

            if (pPos) {
                const dx = pPos[0] - currentStep.target[0];
                const dz = pPos[2] - currentStep.target[2];
                const dist = Math.sqrt(dx * dx + dz * dz);

                if (dist <= 4.0) {
                    playerTutorialState[pId] = stepIndex + 1;
                    updateTutorialText(pId, stepIndex + 1);
                }
            }
        }
    }
}

export function resetTutorial(playerId) {
    startTutorial(playerId);
}
