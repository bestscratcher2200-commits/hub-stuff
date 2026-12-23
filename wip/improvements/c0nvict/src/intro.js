let playersInIntro = {};

const LOCATIONS = [
    { pos: [-42, -135, 19], lookAt: [-42, -170, 19] },
    { pos: [-23.5, -135, -45.5], lookAt: [-23.5, -170, -45.5] },
    { pos: [-26.5, -135, 107.5], lookAt: [-26.5, -170, 107.5] },
    { pos: [120.5, -155, 449.5], lookAt: [120.5, -170, 449.5] }
];

const KEYFRAMES = [
    { timeMs: 0, position: LOCATIONS[0].pos, lookAt: LOCATIONS[0].lookAt },
    { timeMs: 5000, position: LOCATIONS[0].pos, lookAt: LOCATIONS[0].lookAt },
    { timeMs: 15000, position: LOCATIONS[1].pos, lookAt: LOCATIONS[1].lookAt },
    { timeMs: 20000, position: LOCATIONS[1].pos, lookAt: LOCATIONS[1].lookAt },
    { timeMs: 30000, position: LOCATIONS[2].pos, lookAt: LOCATIONS[2].lookAt },
    { timeMs: 35000, position: LOCATIONS[2].pos, lookAt: LOCATIONS[2].lookAt },
    { timeMs: 45000, position: LOCATIONS[3].pos, lookAt: LOCATIONS[3].lookAt },
    { timeMs: 50000, position: LOCATIONS[3].pos, lookAt: LOCATIONS[3].lookAt }
];

const INTRO_TEXTS = [
    { timeMs: 5000, title: "STARTER ISLAND", sub: "Where your journey begins." },
    { timeMs: 15000, title: "LE FORT EN GRES", sub: "The scorching desert." },
    { timeMs: 30000, title: "FROSTED FABLES", sub: "Beneath the icy peaks." },
    { timeMs: 45000, title: "MOBLANDS", sub: "Your adventure starts now!" }
];

function lerp(a, b, t) { return a + (b - a) * t; }

export function playCinematicIntro(playerId) {
    const now = api.now();
    playersInIntro[playerId] = {
        startTime: now,
        endTime: now + 52000,
        originalPos: api.getPosition(playerId),
        currentTextIdx: -1
    };

    api.setClientOption(playerId, "fogChunkDistanceOverride", 1000);
    api.setClientOption(playerId, "fogColourOverride", null);
    api.setClientOption(playerId, "invincible", true);
    api.setClientOption(playerId, "creative", true);
    api.setClientOption(playerId, "useInventory", false);
    api.setPlayerOpacity(playerId, 0);

    api.setClientOption(playerId, "gameCamera", {
        mode: "path",
        keyframes: KEYFRAMES,
        fov: 70,
        blendInMs: 1000,
        letterbox: true,
        hideHud: true
    });

    api.setClientOption(playerId, "cameraTint", [0, 0, 0, 1]);
    api.setClientOption(playerId, "middleTextUpper", [
        { str: "Loading World...\n", style: { color: "white", fontWeight: "bold", fontSize: "2em" } }
    ]);
}

export function tickIntro() {
    const now = api.now();

    for (let pId in playersInIntro) {
        if (!api.playerIsInGame(pId)) {
            delete playersInIntro[pId];
            continue;
        }

        const data = playersInIntro[pId];
        const elapsed = now - data.startTime;

        if (now >= data.endTime) {
            api.setClientOption(pId, "gameCamera", {
                mode: "default",
                transition: { outMs: 2000, holdMs: 500, inMs: 2000 }
            });

            api.setClientOption(pId, "cameraTint", null);
            api.setClientOption(pId, "fogChunkDistanceOverride", 0.6);
            api.setClientOption(pId, "fogColourOverride", "#000000");
            api.setClientOption(pId, "invincible", false);
            api.setClientOption(pId, "creative", false);
            api.setClientOption(pId, "useInventory", true);
            api.setClientOption(pId, "middleTextUpper", "");
            api.setClientOption(pId, "middleTextLower", "");
            api.setPlayerOpacity(pId, 1);
            api.setPosition(pId, data.originalPos);

            delete playersInIntro[pId];
        } else {
            if (elapsed >= 5000 && data.currentTextIdx === -1) {
                data.currentTextIdx = 0;
                api.setClientOption(pId, "cameraTint", null);
                api.setClientOption(pId, "middleTextUpper", "");
            }

            let textIdx = -1;
            for (let i = 0; i < INTRO_TEXTS.length; i++) {
                if (elapsed >= INTRO_TEXTS[i].timeMs) {
                    textIdx = i;
                }
            }

            if (textIdx !== data.currentTextIdx && textIdx >= 0) {
                data.currentTextIdx = textIdx;
                const txt = INTRO_TEXTS[textIdx];
                api.setClientOption(pId, "middleTextLower", [
                    { str: txt.title + "\n", style: { color: "gold", fontWeight: "bold", fontSize: "2em" } },
                    { str: txt.sub, style: { color: "white", fontStyle: "italic", fontSize: "1em" } }
                ]);
            }

            let camPos = KEYFRAMES[0].position;
            for (let i = 0; i < KEYFRAMES.length - 1; i++) {
                if (elapsed >= KEYFRAMES[i].timeMs && elapsed < KEYFRAMES[i+1].timeMs) {
                    const fraction = (elapsed - KEYFRAMES[i].timeMs) / (KEYFRAMES[i+1].timeMs - KEYFRAMES[i].timeMs);
                    camPos = [
                        lerp(KEYFRAMES[i].position[0], KEYFRAMES[i+1].position[0], fraction),
                        lerp(KEYFRAMES[i].position[1], KEYFRAMES[i+1].position[1], fraction),
                        lerp(KEYFRAMES[i].position[2], KEYFRAMES[i+1].position[2], fraction)
                    ];
                    break;
                } else if (elapsed >= KEYFRAMES[KEYFRAMES.length-1].timeMs) {
                    camPos = KEYFRAMES[KEYFRAMES.length-1].position;
                }
            }

            api.setPosition(pId, camPos);
        }
    }
}
