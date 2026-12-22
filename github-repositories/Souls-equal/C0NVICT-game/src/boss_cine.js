var CINE_LOOT = { item: "Gold Coin", min: 15, max: 50, piles: 10 };

var GOLD = { rgb: [255, 200, 60], acc: [255, 240, 160] };
var WHITE = { rgb: [255, 255, 255], acc: [220, 230, 255] };

var J3_ANIM = {
    animationDurationMs: 4400,
    loop: false,
    nodeAnimations: {
        HeadMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.3, rotation: { point: [-0.5, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.7, rotation: { point: [-0.35, 0.2, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        },
        ArmLeftMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.3, rotation: { point: [0, 0, 1.25], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.7, rotation: { point: [0, 0, 0.9], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, 0.1], lerpMode: "catmull-rom-spline" } }
            ]
        },
        ArmRightMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.3, rotation: { point: [0, 0, -1.25], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.7, rotation: { point: [0, 0, -0.9], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, -0.1], lerpMode: "catmull-rom-spline" } }
            ]
        }
    }
};

var OP_ANIM = {
    animationDurationMs: 4400,
    loop: false,
    nodeAnimations: {
        HeadMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.3, rotation: { point: [0, 1.57, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.6, rotation: { point: [0, -1, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        },
        TorsoNode: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.3, rotation: { point: [-0.25, 0.8, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.6, rotation: { point: [-0.2, -0.5, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        }
    }
};

var SUSSY_ANIM = {
    animationDurationMs: 4400,
    loop: false,
    nodeAnimations: {
        ArmRightMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.2, rotation: { point: [-2.6, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.4, rotation: { point: [-1.5, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.55, rotation: { point: [-2.6, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.75, rotation: { point: [0.7, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        },
        ArmLeftMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.2, rotation: { point: [-2.6, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.4, rotation: { point: [-1.5, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.55, rotation: { point: [-2.6, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.75, rotation: { point: [0.7, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        },
        TorsoNode: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.2, rotation: { point: [-0.2, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.55, rotation: { point: [-0.25, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 0.75, rotation: { point: [0.3, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        }
    }
};

var CINE = {
    j3lue: {
        name: "J3LUE",
        epithet: "KNIGHT OF THE DEEP",
        color: "#ff3333",
        rgb: [255, 70, 70],
        acc: [255, 190, 130],
        tint: [0.45, 0.05, 0.05],
        scale: 5,
        voice: "dark",
        equip: "Knight Sword",
        anim: J3_ANIM,
        introMs: 9200,
        deathMs: 8200,
        introLines: ["You dare disturb my slumber?", "Kneel... or perish."],
        deathLines: ["Impossible... how...", "The depths... call me... home..."],
        introRoute: [
            [0, 0, 0.35, 2.4, 0, 72],
            [1800, 0.5, 0.9, 1.7, 0.05, 66],
            [2400, 0.8, 1.5, 0.2, 0.4, 60],
            [2550, 0.82, 1.48, 0.22, 0.4, 58, true],
            [2700, 0.78, 1.52, 0.18, 0.4, 58, true],
            [2850, 0.8, 1.5, 0.2, 0.4, 60, true],
            [4200, 0.3, 1.3, 0.35, 0.75, 54],
            [5600, 0, 1.0, 0.9, 1.0, 44],
            [6400, -0.3, 0.7, 1.0, 1.0, 36],
            [7600, -0.7, 1.9, 0.8, 0.55, 66],
            [9200, -0.9, 2.4, 0.7, 0.5, 72]
        ],
        deathRoute: [
            [0, 0.35, 1.6, 0.55, 0.5, 52],
            [1500, 0, 1.5, 0.8, 0.6, 48],
            [3000, -0.4, 1.4, 1.0, 0.8, 50],
            [3300, -0.2, 1.1, 0.15, 2.2, 56],
            [4000, -0.2, 1.2, 0.3, 1.0, 50],
            [4400, -0.2, 1.3, 0.4, 0.6, 46, true],
            [4500, -0.22, 1.3, 0.42, 0.6, 46, true],
            [4600, -0.18, 1.3, 0.38, 0.6, 48, true],
            [4700, -0.2, 1.3, 0.4, 0.6, 48, true],
            [6000, -1, 2.2, 1.4, 0.5, 66],
            [7200, -1.3, 2.8, 1.8, 0.4, 72]
        ]
    },
    op: {
        name: "Op",
        epithet: "LORD OF MINDS",
        color: "#cc66ff",
        rgb: [190, 90, 255],
        acc: [255, 170, 255],
        tint: [0.35, 0.1, 0.5],
        scale: 5,
        voice: "mechanical",
        equip: null,
        anim: OP_ANIM,
        introMs: 8800,
        deathMs: 7800,
        introLines: ["Your mind is mine to control.", "Resistance is... futile."],
        deathLines: ["My mind... fades...", "Who... controls... me now?"],
        introRoute: [
            [0, 1.6, 1.9, 1.7, 0.4, 70],
            [1800, 0.4, 1.5, 1.0, 0.5, 60],
            [3300, -0.9, 1.3, 0.55, 0.7, 50],
            [3600, -0.95, 1.2, 0.6, 0.85, 46, true],
            [3700, -0.92, 1.22, 0.58, 0.85, 46, true],
            [4800, -0.2, 0.75, 1.0, 1.0, 36],
            [6400, 0.4, 1.0, 0.9, 0.9, 50],
            [7600, 0.9, 2.0, 0.9, 0.6, 66],
            [8800, 1.2, 2.4, 0.8, 0.5, 72]
        ],
        deathRoute: [
            [0, 0.4, 1.6, 0.7, 0.6, 52],
            [1600, -0.2, 1.3, 0.9, 0.7, 46],
            [3000, -0.5, 0.9, 0.9, 0.8, 38],
            [3300, -0.5, 0.9, 0.9, 0.8, 38, true],
            [3400, -0.5, 0.9, 0.9, 0.8, 40, true],
            [3500, -0.5, 0.9, 0.9, 0.8, 40, true],
            [3600, -0.9, 2.6, 1.4, 0.5, 80],
            [5400, -1.3, 3.0, 1.8, 0.4, 74]
        ]
    },
    sussy: {
        name: "Sussyprime",
        epithet: "THE MUSCLE TITAN",
        color: "#ffcc00",
        rgb: [255, 204, 0],
        acc: [255, 240, 160],
        tint: [0.5, 0.4, 0.05],
        scale: 8,
        voice: "gruff",
        equip: null,
        anim: SUSSY_ANIM,
        introMs: 8400,
        deathMs: 7600,
        introLines: ["MUSCLE... SLAM!", "PRIME... FLEX!"],
        deathLines: ["NOT... MY... MUSCLES...", "I... NEVER... SKIPPED... LEG DAY..."],
        introRoute: [
            [0, 0.2, 1.0, 0.1, 1.4, 68],
            [1500, 0.1, 1.2, 0.08, 1.0, 60],
            [2000, 0, 1.4, 0.1, 0.7, 58],
            [2300, 0, 1.45, 0.1, 0.2, 56],
            [2400, 0.02, 1.43, 0.12, 0.2, 54, true],
            [2500, -0.02, 1.47, 0.08, 0.2, 54, true],
            [2600, 0, 1.45, 0.1, 0.2, 56, true],
            [3600, -0.4, 1.0, 0.5, 0.8, 48],
            [5000, -0.1, 0.7, 0.9, 1.0, 38],
            [6800, -0.6, 1.8, 0.7, 0.55, 64],
            [8400, -0.8, 2.3, 0.6, 0.5, 72]
        ],
        deathRoute: [
            [0, 0.3, 1.5, 0.5, 0.55, 54],
            [1500, -0.1, 1.5, 0.6, 0.6, 50],
            [2900, -0.4, 1.25, 0.7, 0.7, 44],
            [3000, -0.4, 1.25, 0.7, 0.7, 44, true],
            [3100, -0.4, 1.25, 0.7, 0.7, 46, true],
            [3200, -0.4, 1.25, 0.7, 0.7, 46, true],
            [3500, -1, 2.4, 1.3, 0.6, 70],
            [5200, -1.3, 3, 1.8, 0.4, 76]
        ]
    }
};

var RITUAL_MS = 6200;

var rituals = {};
var intros = {};
var defeats = {};
var lastPos = {};
var bossIds = {};

var HUMAN = buildHuman(false);
var HUMAN_FLEX = buildHuman(true);

function buildHuman(flex) {
    var pts = [];
    function line(x1, y1, x2, y2, n) {
        for (var i = 0; i <= n; i++) {
            var t = i / n;
            pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
        }
    }
    for (var i = 0; i < 10; i++) {
        var a = Math.PI * 2 * i / 10;
        pts.push([Math.cos(a) * 0.09, 0.86 + Math.sin(a) * 0.09]);
    }
    line(0, 0.77, 0, 0.46, 7);
    line(-0.17, 0.72, 0.17, 0.72, 6);
    if (flex) {
        line(-0.17, 0.72, -0.36, 0.72, 4);
        line(-0.36, 0.72, -0.36, 1.0, 5);
        line(0.17, 0.72, 0.36, 0.72, 4);
        line(0.36, 0.72, 0.36, 1.0, 5);
    } else {
        line(-0.17, 0.72, -0.3, 0.42, 5);
        line(0.17, 0.72, 0.3, 0.42, 5);
    }
    line(0, 0.46, -0.12, 0, 7);
    line(0, 0.46, 0.12, 0, 7);
    line(-0.1, 0.46, 0.1, 0.46, 4);
    return pts;
}

function ok(id) {
    try { return !!id && api.checkValid(id); } catch (e) { return false; }
}

function snd(name, vol, rate) {
    try { api.broadcastSound(name, vol, rate); } catch (e) {}
}

function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
}

function ease(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

function sg(el, a, b) {
    return clamp((el - a) / (b - a), 0, 1);
}

function arenaInfo(p1, p2) {
    var minX = Math.min(p1[0], p2[0]);
    var maxX = Math.max(p1[0], p2[0]);
    var minZ = Math.min(p1[2], p2[2]);
    var maxZ = Math.max(p1[2], p2[2]);
    return {
        cx: (minX + maxX) / 2,
        cz: (minZ + maxZ) / 2,
        gy: Math.min(p1[1], p2[1]),
        top: Math.max(p1[1], p2[1]),
        minX: minX,
        maxX: maxX,
        minZ: minZ,
        maxZ: maxZ,
        half: Math.min(maxX - minX, maxZ - minZ) / 2
    };
}

function insideArena(id, p1, p2) {
    var pos = null;
    try { pos = api.getPosition(id); } catch (e) {}
    if (!pos) return false;
    return pos[0] >= Math.min(p1[0], p2[0]) && pos[0] <= Math.max(p1[0], p2[0]) &&
           pos[1] >= Math.min(p1[1], p2[1]) && pos[1] <= Math.max(p1[1], p2[1]) &&
           pos[2] >= Math.min(p1[2], p2[2]) && pos[2] <= Math.max(p1[2], p2[2]);
}

function colsOf(c) {
    return [
        [c.acc[0], c.acc[1], c.acc[2], 1],
        [c.rgb[0], c.rgb[1], c.rgb[2], 1],
        [c.rgb[0], c.rgb[1], c.rgb[2], 0],
        [c.rgb[0] * 0.5, c.rgb[1] * 0.5, c.rgb[2] * 0.5, 0]
    ];
}

function emit(tex, p1, p2, d1, d2, life, power, size, count, grav, cols, blend) {
    var o = {
        texture: tex,
        pos1: p1,
        pos2: p2,
        dir1: d1,
        dir2: d2,
        minLifeTime: life[0],
        maxLifeTime: life[1],
        minEmitPower: power[0],
        maxEmitPower: power[1],
        minSize: size[0],
        maxSize: size[1],
        manualEmitCount: count,
        gravity: grav,
        colorGradients: [
            { timeFraction: 0, minColor: cols[0], maxColor: cols[1] },
            { timeFraction: 1, minColor: cols[2], maxColor: cols[3] }
        ],
        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }]
    };
    if (blend !== null) o.blendMode = blend === undefined ? 1 : blend;
    try { api.playParticleEffect(o); } catch (e) {}
}

function point(x, y, z, c, size, count, tex) {
    emit(tex || "glint", [x - 0.1, y, z - 0.1], [x + 0.1, y + 0.15, z + 0.1], [0, 0.2, 0], [0, 0.5, 0],
        [0.6, 1.2], [0.1, 0.3], [size * 0.6, size], count || 6, [0, -0.2, 0], colsOf(c), 1);
}

function ring(cx, y, cz, r, n, c, size) {
    for (var i = 0; i < n; i++) {
        var a = Math.PI * 2 / n * i;
        point(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, c, size, 4);
    }
}

function arcRing(cx, y, cz, r, n, phase, c, size) {
    for (var i = 0; i < n; i++) {
        var a = phase + Math.PI * 2 / n * i;
        point(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, c, size, 3);
    }
}

function star(cx, y, cz, outer, inner, c) {
    for (var i = 0; i < 10; i++) {
        var a = Math.PI / 5 * i - Math.PI / 2;
        var r = i % 2 === 0 ? outer : inner;
        point(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, c, 0.2, 5);
    }
}

function burst(x, y, z, c, count, power) {
    emit("glint", [x - 0.5, y - 0.3, z - 0.5], [x + 0.5, y + 0.5, z + 0.5], [-1, -0.3, -1], [1, 1, 1],
        [0.6, 1.4], [power * 0.5, power], [0.25, 0.7], count, [0, -3, 0], colsOf(c), 1);
}

function geyser(x, y, z, count) {
    emit("glint", [x - 0.6, y, z - 0.6], [x + 0.6, y + 0.4, z + 0.6], [-0.4, 2, -0.4], [0.4, 3, 0.4],
        [1.2, 2.4], [9, 16], [0.25, 0.6], count, [0, -9, 0], colsOf(GOLD), 1);
}

function dust(x, y, z, r, count) {
    emit("generic_2", [x - r, y, z - r], [x + r, y + 0.5, z + r], [-1, 0.3, -1], [1, 1.2, 1],
        [0.8, 1.6], [0.8, 2.4], [0.4, 0.9], count, [0, -2, 0],
        [[150, 120, 80, 1], [190, 160, 110, 1], [110, 90, 60, 0], [130, 100, 70, 0]], 1);
}

function mist(x, y, z, r, count) {
    emit("generic_2", [x - r, y, z - r], [x + r, y + 0.3, z + r], [-0.3, 0.1, -0.3], [0.3, 0.4, 0.3],
        [1.2, 2.4], [0.2, 0.8], [0.6, 1.4], count, [0, 0.1, 0],
        [[200, 210, 230, 0.9], [170, 185, 215, 0.9], [120, 130, 160, 0], [90, 100, 130, 0]], null);
}

function column(x, y, z, h, c, n) {
    for (var i = 0; i <= n; i++) point(x, y + h * i / n, z, c, 0.28, 4);
}

function embers(cx, y, cz, r, c, count) {
    emit("glint", [cx - r, y, cz - r], [cx + r, y + 2, cz + r], [-0.2, -0.5, -0.2], [0.2, -0.1, 0.2],
        [1.2, 2.2], [0, 0.3], [0.12, 0.3], count, [0, -0.8, 0], colsOf(c), 1);
}

function floatMotes(cx, y, cz, r, c, count) {
    emit("soul_0", [cx - r, y, cz - r], [cx + r, y + 1, cz + r], [-0.1, 0.4, -0.1], [0.1, 1, 0.1],
        [1.5, 3], [0.2, 0.7], [0.15, 0.35], count, [0, 0.5, 0], colsOf(c), 1);
}

function silhouette(px, gy, pz, H, theta, cut, c, pts, jit) {
    var rx = Math.cos(theta);
    var rz = -Math.sin(theta);
    for (var i = 0; i < pts.length; i++) {
        var u = pts[i][0];
        var v = pts[i][1];
        if (v < cut) continue;
        var jx = jit ? (Math.random() - 0.5) * jit : 0;
        var jy = jit ? (Math.random() - 0.5) * jit : 0;
        var jz = jit ? (Math.random() - 0.5) * jit : 0;
        var x = px + rx * u * H + jx;
        var y = gy + v * H + jy;
        var z = pz + rz * u * H + jz;
        emit("soul_0", [x - 0.1, y, z - 0.1], [x + 0.1, y + 0.15, z + 0.1],
            [0, 0.3, 0], [0, 0.8, 0], [0.5, 1], [0.1, 0.4], [0.18 + H * 0.02, 0.3 + H * 0.03],
            2, [0, 0.2, 0], colsOf(c), 1);
    }
}

function slash(cx, gy, cz, theta, H, c, flip) {
    var rx = Math.cos(theta);
    var rz = -Math.sin(theta);
    for (var i = 0; i <= 14; i++) {
        var t = i / 14;
        var u = (-0.6 + 1.2 * t) * H * (flip ? -1 : 1);
        var v = (1.25 - 1.0 * t) * H;
        point(cx + rx * u, gy + v, cz + rz * u, c, 0.38, 4);
    }
}

function tickRings(list, now, cx, y, cz, c) {
    for (var i = list.length - 1; i >= 0; i--) {
        var r = list[i];
        var p = (now - r.t) / r.dur;
        if (p >= 1) {
            list.splice(i, 1);
            continue;
        }
        if (p < 0) continue;
        if (now >= r.next) {
            r.next = now + 70;
            ring(cx, y, cz, Math.max(0.5, r.max * ease(p)), 26, r.col || c, 0.22);
        }
    }
}

function camPoint(A, H, gy, cx, cz, th, d, y) {
    var x = cx + Math.sin(th) * d * H;
    var z = cz + Math.cos(th) * d * H;
    var yy = clamp(gy + y * H, gy + 1, A.top - 1.5);
    x = clamp(x, A.minX + 2, A.maxX - 2);
    z = clamp(z, A.minZ + 2, A.maxZ - 2);
    return [x, yy, z];
}

function buildKeyframes(route, A, H, gy, cx, cz, angle) {
    var kf = [];
    for (var i = 0; i < route.length; i++) {
        var r = route[i];
        var j = r[6] ? (Math.random() - 0.5) * 0.08 : 0;
        var pos = camPoint(A, H, gy, cx, cz, angle + r[1], r[2] + j, r[3] + j);
        kf.push({
            timeMs: r[0],
            position: pos,
            lookAt: [cx, gy + r[4] * H, cz],
            fov: r[5]
        });
    }
    return kf;
}

function lockPlayers(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
        var id = list[i];
        if (!ok(id)) continue;
        var sp = null;
        try { sp = api.getClientOption(id, "speedMultiplier"); } catch (e) {}
        try { api.setClientOption(id, "speedMultiplier", 0); } catch (e) {}
        try { api.setClientOption(id, "invincible", true); } catch (e) {}
        out.push({ id: id, sp: sp });
    }
    return out;
}

function unlockPlayers(list, abort) {
    for (var i = 0; i < list.length; i++) {
        var id = list[i].id;
        if (!ok(id)) continue;
        try {
            api.setClientOption(id, "gameCamera", abort ? { mode: "default" } : { mode: "default", transition: { outMs: 1000, holdMs: 0, inMs: 1000 } });
        } catch (e) {}
        try { api.setClientOption(id, "dialogue", null); } catch (e) {}
        try { api.setClientOption(id, "cameraTint", null); } catch (e) {}
        try { api.setClientOption(id, "invincible", false); } catch (e) {}
        try { api.setClientOption(id, "middleTextUpper", ""); } catch (e) {}
        try { api.setClientOption(id, "middleTextLower", ""); } catch (e) {}
        if (list[i].sp !== null && list[i].sp !== undefined && list[i].sp !== 0) {
            try { api.setClientOption(id, "speedMultiplier", list[i].sp); } catch (e) {}
        } else {
            try { api.setClientOptionToDefault(id, "speedMultiplier"); } catch (e) {}
        }
    }
}

function setCamera(list, kf) {
    for (var i = 0; i < list.length; i++) {
        try {
            api.setClientOption(list[i].id, "gameCamera", {
                mode: "path",
                keyframes: kf,
                blendInMs: 600,
                letterbox: true,
                hideHud: true
            });
        } catch (e) {}
    }
}

function tintAll(list, rgba) {
    for (var i = 0; i < list.length; i++) {
        try { api.setClientOption(list[i].id, "cameraTint", rgba); } catch (e) {}
    }
}

function bigText(list, parts) {
    for (var i = 0; i < list.length; i++) {
        var id = typeof list[i] === "object" ? list[i].id : list[i];
        try { api.setClientOption(id, "middleTextUpper", parts); } catch (e) {}
    }
}

function clearText(list) {
    for (var i = 0; i < list.length; i++) {
        var id = typeof list[i] === "object" ? list[i].id : list[i];
        try { api.setClientOption(id, "middleTextUpper", ""); } catch (e) {}
        try { api.setClientOption(id, "middleTextLower", ""); } catch (e) {}
    }
}

function lowerText(list, parts) {
    for (var i = 0; i < list.length; i++) {
        try { api.setClientOption(list[i].id, "middleTextLower", parts); } catch (e) {}
    }
}

function dialogue(list, c, line) {
    for (var i = 0; i < list.length; i++) {
        try {
            api.setClientOption(list[i].id, "dialogue", { line: line, speakerName: c.name, voice: c.voice });
        } catch (e) {}
    }
}

function clearDialogue(list) {
    for (var i = 0; i < list.length; i++) {
        try { api.setClientOption(list[i].id, "dialogue", null); } catch (e) {}
    }
}

function once(st, key, el, at, fn) {
    if (el >= at && !st.ev[key]) {
        st.ev[key] = true;
        fn();
    }
}

function angleToFirst(players, cx, cz) {
    for (var i = 0; i < players.length; i++) {
        var id = typeof players[i] === "object" ? players[i].id : players[i];
        if (!ok(id)) continue;
        var pos = null;
        try { pos = api.getPosition(id); } catch (e) {}
        if (pos) return Math.atan2(pos[0] - cx, pos[2] - cz);
    }
    return 0;
}

function anchor(st, y) {
    try {
        api.setPosition(st.id, [st.A.cx, y, st.A.cz]);
        api.setVelocity(st.id, 0, 0, 0);
    } catch (e) {}
}

function titleCard(st, c, sub) {
    bigText(st.players, [
        { str: c.name.toUpperCase() + "\n", style: { color: c.color, fontSize: "3em", fontWeight: "bold" } },
        { str: sub, style: { color: "#ffffff", fontSize: "1.5em", fontWeight: "bold" } }
    ]);
}

function dropLoot(st) {
    var L = CINE_LOOT;
    var total = L.min + Math.floor(Math.random() * (L.max - L.min + 1));
    var piles = L.piles;
    var weights = [];
    var sum = 0;
    for (var i = 0; i < piles; i++) {
        var w = 0.6 + Math.random();
        weights.push(w);
        sum += w;
    }
    var left = total;
    for (var j = 0; j < piles; j++) {
        var amt = j === piles - 1 ? left : Math.round(total * weights[j] / sum);
        amt = Math.max(1, Math.min(amt, left - (piles - 1 - j)));
        left -= amt;
        var ang = Math.PI * 2 * j / piles + Math.random() * 0.4;
        var rad = 2.2 + Math.random() * 3.2;
        var x = st.px + Math.cos(ang) * rad;
        var z = st.pz + Math.sin(ang) * rad;
        var dropped = false;
        try {
            api.createItemDrop(x, st.gy + 1.5, z, L.item, amt);
            dropped = true;
        } catch (e) {}
        if (!dropped && st.killerId && ok(st.killerId)) {
            try { api.giveItem(st.killerId, L.item, amt); } catch (e) {}
        }
    }
    st.lootTotal = total;
    return total;
}

function lootMessage(st, c) {
    try {
        api.broadcastMessage(st.killer + " DEFEATED " + c.name + "! " + st.lootTotal + " " + CINE_LOOT.item + " dropped!", { color: "gold" });
    } catch (e) {}
    lowerText(st.players, [
        { str: "Slain by " + st.killer + "  |  ", style: { color: "#ffd24a", fontSize: "1.2em" } },
        { str: "+" + st.lootTotal + " " + CINE_LOOT.item, style: { color: "#ffe680", fontSize: "1.2em", fontWeight: "bold" } }
    ]);
}

var SWORD_PARTS = [
    { w: 0.55, h: 5.2, d: 0.14, off: 0, col: [190, 195, 210], emi: [90, 20, 20] },
    { w: 2.2, h: 0.3, d: 0.4, off: 5.2, col: [60, 50, 60], emi: null },
    { w: 0.26, h: 1.3, d: 0.26, off: 5.5, col: [40, 28, 22], emi: null },
    { w: 0.45, h: 0.45, d: 0.45, off: 6.8, col: [200, 60, 60], emi: [120, 20, 20] }
];

function createSword(st) {
    st.sword = [];
    for (var i = 0; i < SWORD_PARTS.length; i++) {
        var p = SWORD_PARTS[i];
        var o = { width: p.w, height: p.h, depth: p.d, diffuseColor: p.col };
        if (p.emi) o.emissiveColor = p.emi;
        var id = null;
        try { id = api.attemptCreateMeshEntity("Box", o, ""); } catch (e) {}
        if (id !== null && id !== undefined) st.sword.push({ id: id, off: p.off });
    }
}

function placeSword(st, y, yaw) {
    if (!st.sword) return;
    for (var i = 0; i < st.sword.length; i++) {
        var s = st.sword[i];
        try {
            api.setPosition(s.id, st.px, y + s.off, st.pz);
            api.setEntityRotation(s.id, 0, yaw, 0);
        } catch (e) {}
    }
}

function removeSword(st) {
    if (!st.sword) return;
    for (var i = 0; i < st.sword.length; i++) {
        try { api.deleteMeshEntity(st.sword[i].id); } catch (e) {}
    }
    st.sword = null;
}

function runRitual(r, now) {
    var el = now - r.t0;
    if (el > RITUAL_MS) {
        delete rituals[r.type];
        return;
    }
    var c = CINE[r.type];
    var p = clamp(el / 5000, 0, 1);

    if (!r.titled) {
        r.titled = true;
        r.titleList = [];
        var pids = api.getPlayerIds();
        for (var i = 0; i < pids.length; i++) {
            if (insideArena(pids[i], r.p1, r.p2)) r.titleList.push(pids[i]);
        }
        bigText(r.titleList, [
            { str: "SOMETHING STIRS BELOW...\n", style: { color: c.color, fontSize: "2.2em", fontWeight: "bold" } },
            { str: "Steel yourself.", style: { color: "#ffffff", fontSize: "1.1em" } }
        ]);
    }
    if (r.titled && !r.cleared && el > 3000) {
        r.cleared = true;
        clearText(r.titleList);
    }

    if (now >= r.next) {
        r.next = now + 170;
        var rad = Math.max(1.5, r.R * ease(p));
        ring(r.A.cx, r.A.gy + 0.15, r.A.cz, rad, 22, c, 0.22);
        star(r.A.cx, r.A.gy + 0.2, r.A.cz, rad * 0.85, rad * 0.33, c);
        for (var k = 0; k < 8; k++) {
            var ang = k * Math.PI / 4 + p * 0.4;
            var len = rad * (0.4 + 0.6 * p);
            for (var s = 1; s <= 2; s++) {
                point(r.A.cx + Math.cos(ang) * len * s / 2, r.A.gy + 0.1, r.A.cz + Math.sin(ang) * len * s / 2, c, 0.2, 3);
            }
        }
        emit("glint", [r.A.cx - rad, r.A.gy, r.A.cz - rad], [r.A.cx + rad, r.A.gy + 0.5, r.A.cz + rad],
            [0, 1, 0], [0, 2, 0], [1, 2], [0.5, 1.5], [0.15, 0.35], Math.floor(10 + 30 * p), [0, -0.2, 0], colsOf(c), 1);
    }
    if (now >= r.nextSnd) {
        r.nextSnd = now + 1000;
        snd("ZombieGrunt1", 0.4 + 0.5 * p, 0.3);
    }
}

function introJ3(st, el, now) {
    var A = st.A;
    var H = st.H;
    var c = st.c;
    var gp = sg(el, 0, 2300);

    if (now >= st.next && el < 5600) {
        st.next = now + 140;
        if (el < 2400) {
            ring(A.cx, A.gy + 0.15, A.cz, H * 1.1 * ease(gp), 24, c, 0.22);
            for (var k = 0; k < 4; k++) {
                var ang = k * Math.PI / 2 + 0.4;
                var len = H * 1.3 * ease(gp);
                for (var s = 1; s <= 3; s++) {
                    point(A.cx + Math.cos(ang) * len * s / 3, A.gy + 0.1, A.cz + Math.sin(ang) * len * s / 3, c, 0.2, 3);
                }
            }
            var mr = H * 1.9 * (1 - 0.65 * gp);
            for (var m = 0; m < 8; m++) {
                var ma = m * Math.PI / 4 + el * 0.0008;
                mist(A.cx + Math.cos(ma) * mr, A.gy + 0.2, A.cz + Math.sin(ma) * mr, 1.2, 3);
            }
        } else {
            mist(A.cx, A.gy + 0.3, A.cz, H * 0.5, 10);
            dust(A.cx, A.gy, A.cz, H * 0.3, 8);
        }
    }

    if (el < 2400 && now >= st.nextSnd) {
        st.nextSnd = now + 700;
        snd("ZombieGrunt1", 0.5 + 0.4 * gp, 0.25);
    }

    once(st, "bolt", el, 2400, function () {
        column(A.cx, A.gy, A.cz, H * 3, WHITE, 26);
        burst(A.cx, A.gy + 1, A.cz, WHITE, 200, 10);
        dust(A.cx, A.gy + 0.3, A.cz, H * 0.5, 120);
        st.rings.push({ t: now, dur: 900, max: H * 1.5, next: 0, col: WHITE });
        tintAll(st.players, [1, 1, 1, 0.85]);
        snd("ZombieHurt1", 1, 0.3);
        snd("reaverGrunt", 1, 0.25);
    });
    once(st, "boltTint", el, 2550, function () {
        tintAll(st.players, [0.05, 0.1, 0.3, 0.3]);
    });
    once(st, "boltTint2", el, 3300, function () {
        tintAll(st.players, [0.05, 0.1, 0.3, 0.15]);
    });
    once(st, "roar", el, 5400, function () {
        try { api.animateEntity(st.id, c.anim, 0, 1); } catch (e) {}
        st.rings.push({ t: now, dur: 1000, max: H * 2, next: 0 });
        burst(A.cx, A.gy + H * 0.6, A.cz, c, 140, 9);
        snd("reaverGrunt", 1, 0.3);
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.3]);
    });
    once(st, "equip", el, 5600, function () {
        try { api.setMobSetting(st.id, "heldItemName", c.equip); } catch (e) {}
        burst(A.cx, A.gy + H * 0.55, A.cz, WHITE, 90, 7);
        snd("ZombieHurt1", 1, 2);
    });
    once(st, "slash1", el, 6000, function () {
        slash(A.cx, A.gy, A.cz, st.angle, H, c, false);
        snd("ZombieGrunt1", 1, 1.6);
    });
    once(st, "slash2", el, 6300, function () {
        slash(A.cx, A.gy, A.cz, st.angle, H, c, true);
        snd("ZombieGrunt1", 1, 1.8);
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.12]);
    });
    once(st, "title", el, 6800, function () {
        titleCard(st, c, c.epithet);
        st.rings.push({ t: now, dur: 1100, max: H * 2.2, next: 0 });
        snd("reaverGrunt", 0.7, 0.5);
    });
    once(st, "line1", el, 7000, function () {
        dialogue(st.players, c, c.introLines[0]);
    });
    once(st, "line2", el, 7800, function () {
        dialogue(st.players, c, c.introLines[1]);
    });
    once(st, "titleOff", el, 8300, function () {
        clearText(st.players);
        clearDialogue(st.players);
        tintAll(st.players, null);
    });
    once(st, "fight", el, 8600, function () {
        bigText(st.players, [{ str: "FIGHT!", style: { color: "#ff3333", fontSize: "3.2em", fontWeight: "bold" } }]);
        snd("ZombieGrunt1", 1, 0.6);
    });

    if (el >= 5400 && el < 8300 && now >= st.nextEmber) {
        st.nextEmber = now + 200;
        embers(A.cx, A.gy + H * 0.9, A.cz, H * 0.6, c, 8);
    }

    return A.gy - st.depth * (1 - ease(sg(el, 2600, 5400)));
}

function introOp(st, el, now) {
    var A = st.A;
    var H = st.H;
    var c = st.c;
    var p = sg(el, 0, 3600);

    if (now >= st.next) {
        st.next = now + 130;
        if (el < 3600) {
            ring(A.cx, A.gy + 0.15, A.cz, H * 1.4 * ease(p), 24, c, 0.22);
            if (p > 0.2) star(A.cx, A.gy + 0.2, A.cz, H * 1.2 * ease(p), H * 0.45 * ease(p), c);
            for (var k = 0; k < 3; k++) {
                var rr = H * 2.4 * Math.pow(1 - p, 1.2) + 0.5;
                var phase = el * 0.004 * (k % 2 ? 1 : -1) + k * 2.1;
                arcRing(A.cx, A.gy + H * (0.2 + 0.35 * k + 0.2 * p), A.cz, rr, 10, phase, c, 0.26);
            }
            column(A.cx, A.gy, A.cz, H * 1.8 * p, c, 8);
        } else if (el < 7000) {
            for (var h = 0; h < 2; h++) {
                arcRing(A.cx, A.gy + H * (0.5 + 0.4 * h), A.cz, H * 0.7, 12, el * 0.004 * (h ? -1 : 1), c, 0.24);
            }
        }
    }

    if (el < 3600 && now >= st.nextSnd) {
        st.nextSnd = now + 450;
        snd("ZombieGrunt1", 0.5 + 0.5 * p, 0.3 + 1.2 * p);
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], Math.floor(el / 450) % 2 ? 0.45 : 0.25]);
    }

    once(st, "materialize", el, 3600, function () {
        anchor(st, A.gy);
        try { api.animateEntity(st.id, c.anim, 0, 1); } catch (e) {}
        burst(A.cx, A.gy + H * 0.6, A.cz, c, 260, 12);
        burst(A.cx, A.gy + H * 0.6, A.cz, WHITE, 120, 8);
        st.rings.push({ t: now, dur: 1000, max: H * 2.4, next: 0 });
        st.rings.push({ t: now + 200, dur: 1000, max: H * 1.8, next: 0, col: WHITE });
        st.rings.push({ t: now + 400, dur: 1000, max: H * 1.2, next: 0 });
        tintAll(st.players, [1, 1, 1, 0.9]);
        snd("reaverGrunt", 1, 0.3);
        snd("ZombieHurt1", 1, 0.3);
    });
    once(st, "glitch1", el, 3800, function () {
        tintAll(st.players, [0.1, 0.8, 1, 0.5]);
    });
    once(st, "glitch2", el, 3950, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.5]);
    });
    once(st, "glitch3", el, 4100, function () {
        tintAll(st.players, [1, 1, 1, 0.4]);
    });
    once(st, "glitch4", el, 4300, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.15]);
    });
    once(st, "line1", el, 4300, function () {
        dialogue(st.players, c, c.introLines[0]);
    });
    once(st, "title", el, 5000, function () {
        titleCard(st, c, c.epithet);
        snd("reaverGrunt", 0.7, 0.5);
    });
    once(st, "pulse1", el, 5400, function () {
        st.rings.push({ t: now, dur: 1100, max: H * 2.2, next: 0 });
        snd("ZombieGrunt1", 1, 0.5);
    });
    once(st, "line2", el, 6200, function () {
        dialogue(st.players, c, c.introLines[1]);
    });
    once(st, "pulse2", el, 6200, function () {
        st.rings.push({ t: now, dur: 1100, max: H * 2.6, next: 0, col: WHITE });
        snd("ZombieGrunt1", 1, 0.4);
    });
    once(st, "titleOff", el, 7200, function () {
        clearText(st.players);
        clearDialogue(st.players);
        tintAll(st.players, null);
    });
    once(st, "fight", el, 8000, function () {
        bigText(st.players, [{ str: "FIGHT!", style: { color: "#cc66ff", fontSize: "3.2em", fontWeight: "bold" } }]);
        snd("ZombieGrunt1", 1, 0.6);
    });

    if (el >= 3600 && el < 7200 && now >= st.nextEmber) {
        st.nextEmber = now + 200;
        floatMotes(A.cx, A.gy + 1, A.cz, H * 0.7, c, 10);
    }

    return el < 3600 ? A.gy - st.depth : A.gy;
}

function introSussy(st, el, now) {
    var A = st.A;
    var H = st.H;
    var c = st.c;
    var dropH = Math.min(A.top - A.gy - 2, 22);
    var fall = sg(el, 1700, 2300);

    if (now >= st.next && el < 2300) {
        st.next = now + 140;
        var rr = H * 0.9 * (1 - sg(el, 0, 2300)) + 0.4;
        ring(A.cx, A.gy + 0.15, A.cz, rr, 22, c, 0.24);
        for (var k = 0; k < 4; k++) {
            var ang = k * Math.PI / 2;
            for (var s = 1; s <= 2; s++) {
                point(A.cx + Math.cos(ang) * rr * s / 2, A.gy + 0.1, A.cz + Math.sin(ang) * rr * s / 2, c, 0.2, 3);
            }
        }
        emit("generic_2", [A.cx - H * 1.2, A.gy + dropH, A.cz - H * 1.2], [A.cx + H * 1.2, A.gy + dropH + 2, A.cz + H * 1.2],
            [-0.1, -1, -0.1], [0.1, -0.5, 0.1], [1.2, 2], [1, 3], [0.3, 0.7], 14, [0, -4, 0],
            [[150, 120, 80, 1], [190, 160, 110, 1], [110, 90, 60, 0], [130, 100, 70, 0]], 1);
    }
    if (el >= 1700 && el < 2300) {
        column(A.cx, A.gy + dropH * (1 - fall * fall), A.cz, 6, c, 6);
    }

    if (el < 2300 && now >= st.nextSnd) {
        var gap = 450 - 250 * sg(el, 0, 2300);
        st.nextSnd = now + gap;
        snd("ZombieHurt1", 0.4 + 0.5 * sg(el, 0, 2300), 0.2);
    }

    once(st, "impact", el, 2300, function () {
        st.rings.push({ t: now, dur: 1100, max: H * 3, next: 0 });
        st.rings.push({ t: now + 150, dur: 1100, max: H * 2.4, next: 0, col: WHITE });
        st.rings.push({ t: now + 300, dur: 1100, max: H * 1.8, next: 0 });
        dust(A.cx, A.gy + 0.3, A.cz, H * 0.8, 240);
        burst(A.cx, A.gy + 1, A.cz, c, 200, 11);
        tintAll(st.players, [1, 1, 1, 0.9]);
        snd("ZombieHurt1", 1, 0.2);
        snd("reaverGrunt", 1, 0.3);
    });
    once(st, "impactTint", el, 2450, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.4]);
    });
    once(st, "impactTint2", el, 2900, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.15]);
    });
    once(st, "flex", el, 2800, function () {
        try { api.animateEntity(st.id, c.anim, 0, 1); } catch (e) {}
    });
    once(st, "line1", el, 3000, function () {
        dialogue(st.players, c, c.introLines[0]);
    });
    var thumps = [3400, 3900, 4400];
    for (var t = 0; t < thumps.length; t++) {
        (function (idx, at) {
            once(st, "thump" + idx, el, at, function () {
                st.rings.push({ t: now, dur: 800, max: H * 1.2, next: 0 });
                burst(A.cx, A.gy + H * 0.6, A.cz, GOLD, 60, 6);
                snd("ZombieHurt1", 0.8, 0.5 + idx * 0.1);
            });
        })(t, thumps[t]);
    }
    once(st, "title", el, 4600, function () {
        titleCard(st, c, c.epithet);
        snd("reaverGrunt", 0.7, 0.5);
    });
    once(st, "line2", el, 5600, function () {
        dialogue(st.players, c, c.introLines[1]);
    });
    once(st, "titleOff", el, 6800, function () {
        clearText(st.players);
        clearDialogue(st.players);
        tintAll(st.players, null);
    });
    once(st, "fight", el, 7600, function () {
        bigText(st.players, [{ str: "FIGHT!", style: { color: "#ffcc00", fontSize: "3.2em", fontWeight: "bold" } }]);
        snd("ZombieGrunt1", 1, 0.6);
    });

    if (el >= 2800 && el < 6800 && now >= st.nextEmber) {
        st.nextEmber = now + 200;
        embers(A.cx, A.gy + H * 0.9, A.cz, H * 0.7, GOLD, 10);
    }

    if (el < 1700) return A.gy - st.depth;
    if (el < 2300) return A.gy + dropH * (1 - fall * fall);
    return A.gy;
}

var INTRO_FN = { j3lue: introJ3, op: introOp, sussy: introSussy };

function endIntro(type, abort) {
    var st = intros[type];
    if (!st) return;
    unlockPlayers(st.players, abort);
    if (!abort && st.c.equip && ok(st.id)) {
        try { api.setMobSetting(st.id, "heldItemName", st.c.equip); } catch (e) {}
    }
    delete intros[type];
}

function runIntro(st, now) {
    var el = now - st.t0;
    if (!ok(st.id)) {
        endIntro(st.type, true);
        return;
    }
    var y = INTRO_FN[st.type](st, el, now);
    if (y !== null && y !== undefined && el < st.c.introMs - 200) anchor(st, y);
    tickRings(st.rings, now, st.A.cx, st.A.gy + 0.2, st.A.cz, st.c);
    if (el >= st.c.introMs) endIntro(st.type, false);
}

function deathCommon(st, el, now, flashCol) {
    var c = st.c;
    once(st, "flash0", el, 0, function () {
        tintAll(st.players, [1, 1, 1, 0.6]);
        dialogue(st.players, c, c.deathLines[0]);
        snd("ZombieHurt1", 1, 0.45);
        burst(st.px, st.gy + st.H * 0.5, st.pz, c, 80, 6);
    });
    once(st, "flash1", el, 180, function () {
        tintAll(st.players, [0.9, 0.9, 0.9, 0.3]);
    });
    once(st, "flash2", el, 450, function () {
        tintAll(st.players, flashCol || [c.tint[0], c.tint[1], c.tint[2], 0.25]);
    });
    once(st, "line2", el, 2200, function () {
        dialogue(st.players, c, c.deathLines[1]);
    });
    once(st, "lineOff", el, 3200, function () {
        clearDialogue(st.players);
    });
}

function deathJ3(st, el, now) {
    var c = st.c;
    var H = st.H;
    var gy = st.gy;
    deathCommon(st, el, now);

    if (el < 3000 && now >= st.next) {
        st.next = now + 170;
        var cut = el < 900 ? 0 : 0.95 * sg(el, 900, 3000);
        silhouette(st.px, gy, st.pz, H, st.angle + 0.1, cut, c, HUMAN, 0);
        mist(st.px, gy + 0.3, st.pz, H * 0.4, 4);
    }
    once(st, "groan", el, 1000, function () { snd("reaverGrunt", 0.8, 0.25); });
    once(st, "ring1", el, 1200, function () {
        st.rings.push({ t: now, dur: 900, max: H * 1.4, next: 0 });
        snd("ZombieGrunt1", 0.9, 0.3);
    });
    once(st, "ring2", el, 1800, function () {
        st.rings.push({ t: now, dur: 900, max: H * 1.7, next: 0 });
        snd("ZombieGrunt1", 0.9, 0.25);
    });
    once(st, "swordMake", el, 3000, function () {
        createSword(st);
        placeSword(st, gy + 26, 0);
    });

    var SW_DROP = 26;
    if (el >= 3200 && el < 4400) {
        var p = sg(el, 3200, 4400);
        var y = gy + SW_DROP - (SW_DROP + 0.4) * p * p;
        placeSword(st, y, el * 0.012);
        if (now >= st.nextCol) {
            st.nextCol = now + 140;
            column(st.px, y, st.pz, 7, c, 6);
            ring(st.px, gy + 0.15, st.pz, H * 1.0 * (1 - p) + 0.5, 22, c, 0.24);
        }
    }

    once(st, "impact", el, 4400, function () {
        placeSword(st, gy - 0.4, st.angle);
        st.rings.push({ t: now, dur: 1100, max: H * 2.6, next: 0 });
        st.rings.push({ t: now + 200, dur: 1100, max: H * 2, next: 0, col: WHITE });
        dust(st.px, gy + 0.3, st.pz, H * 0.6, 200);
        burst(st.px, gy + 1, st.pz, c, 250, 11);
        burst(st.px, gy + 1, st.pz, WHITE, 120, 8);
        geyser(st.px, gy + 0.5, st.pz, 160);
        tintAll(st.players, [1, 1, 1, 0.9]);
        snd("ZombieHurt1", 1, 0.25);
        snd("reaverGrunt", 1, 0.3);
        dropLoot(st);
    });
    once(st, "impactFade", el, 4600, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.3]);
    });
    once(st, "impactFade2", el, 5000, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.12]);
    });
    once(st, "title", el, 4800, function () {
        titleCard(st, c, "DEFEATED");
        lootMessage(st, c);
        snd("levelup", 1, 1);
    });

    if (el >= 4500 && el < 6900 && now >= st.nextEmber) {
        st.nextEmber = now + 150;
        column(st.px, gy + 7, st.pz, 8, c, 8);
        embers(st.px, gy + H * 1.2, st.pz, H * 0.8, GOLD, 12);
    }

    once(st, "crack", el, 6700, function () {
        tintAll(st.players, [1, 1, 1, 0.4]);
        burst(st.px, gy + 4, st.pz, WHITE, 80, 7);
        snd("ZombieHurt1", 1, 1.2);
    });
    once(st, "shatter", el, 7000, function () {
        removeSword(st);
        burst(st.px, gy + 4, st.pz, c, 260, 12);
        burst(st.px, gy + 5, st.pz, WHITE, 160, 9);
        st.rings.push({ t: now, dur: 1000, max: H * 2, next: 0 });
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.1]);
        snd("ZombieHurt1", 1, 0.8);
    });
    once(st, "titleOff", el, 7400, function () {
        clearText(st.players);
        tintAll(st.players, null);
    });
}

function deathOp(st, el, now) {
    var c = st.c;
    var H = st.H;
    var gy = st.gy;
    deathCommon(st, el, now);

    if (el < 2600 && now >= st.next) {
        st.next = now + 170;
        var cut = el < 900 ? 0 : 0.95 * sg(el, 900, 2600);
        silhouette(st.px, gy, st.pz, H, st.angle + 0.1, cut, c, HUMAN, 0.9);
    }

    if (el >= 1000 && el < 3200 && now >= st.nextCol) {
        st.nextCol = now + 130;
        var q = sg(el, 1000, 3200);
        for (var k = 0; k < 3; k++) {
            var rr = H * (1.7 - 1.45 * q * q);
            arcRing(st.px, gy + H * (0.25 + 0.3 * k), st.pz, Math.max(0.4, rr), 14, el * 0.006 * (k % 2 ? 1 : -1) + k, c, 0.26);
        }
    }
    once(st, "groan", el, 1000, function () { snd("reaverGrunt", 0.8, 0.25); });

    once(st, "singularity", el, 3000, function () {
        tintAll(st.players, [0, 0, 0, 0.55]);
        burst(st.px, gy + H * 0.5, st.pz, WHITE, 40, 2);
        snd("ZombieGrunt1", 1, 0.15);
    });

    once(st, "explode", el, 3300, function () {
        burst(st.px, gy + H * 0.5, st.pz, c, 320, 13);
        burst(st.px, gy + H * 0.5, st.pz, WHITE, 200, 9);
        column(st.px, gy, st.pz, H * 3, c, 24);
        st.rings.push({ t: now, dur: 1200, max: H * 2.8, next: 0 });
        st.rings.push({ t: now + 150, dur: 1200, max: H * 2.2, next: 0, col: WHITE });
        st.rings.push({ t: now + 300, dur: 1200, max: H * 1.6, next: 0 });
        st.rings.push({ t: now + 450, dur: 1200, max: H * 1.0, next: 0, col: WHITE });
        geyser(st.px, gy + 0.5, st.pz, 160);
        tintAll(st.players, [1, 1, 1, 0.9]);
        snd("ZombieHurt1", 1, 0.3);
        snd("reaverGrunt", 1, 0.3);
        dropLoot(st);
    });
    once(st, "fade1", el, 3500, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.35]);
    });
    once(st, "fade2", el, 4200, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.12]);
    });
    once(st, "title", el, 3600, function () {
        titleCard(st, c, "DEFEATED");
        lootMessage(st, c);
        snd("levelup", 1, 1);
    });

    if (el >= 3500 && el < 6600 && now >= st.nextEmber) {
        st.nextEmber = now + 130;
        floatMotes(st.px, gy + 1, st.pz, H * 0.9, c, 14);
        var t = (el - 3500) * 0.004;
        for (var s = 0; s < 3; s++) {
            var a = t + s * Math.PI * 2 / 3;
            var hy = gy + ((el - 3500) * 0.0025 * H + s * H * 0.4) % (H * 1.8);
            point(st.px + Math.cos(a) * H * 0.7, hy, st.pz + Math.sin(a) * H * 0.7, GOLD, 0.3, 4);
        }
    }
    once(st, "titleOff", el, 6300, function () {
        clearText(st.players);
        tintAll(st.players, null);
    });
}

function deathSussy(st, el, now) {
    var c = st.c;
    var H = st.H;
    var gy = st.gy;
    deathCommon(st, el, now, [0.5, 0.4, 0.05, 0.25]);

    if (el < 3000 && now >= st.next) {
        st.next = now + 150;
        var scale = 1 + 0.5 * sg(el, 0, 2800) + 0.05 * Math.sin(el * 0.02);
        var flick = el > 2600 && Math.floor(el / 100) % 2 === 0;
        if (!flick) silhouette(st.px, gy, st.pz, H * scale, st.angle + 0.1, 0, GOLD, HUMAN_FLEX, el > 2600 ? 0.8 : 0);
    }
    var thumps = [400, 1000, 1600, 2200];
    for (var t = 0; t < thumps.length; t++) {
        (function (idx, at) {
            once(st, "thump" + idx, el, at, function () {
                st.rings.push({ t: now, dur: 800, max: H * (1.0 + idx * 0.35), next: 0, col: GOLD });
                snd("ZombieHurt1", 0.8 + idx * 0.05, 0.4 + idx * 0.15);
                tintAll(st.players, [0.6, 0.5, 0.1, 0.35]);
            });
        })(t, thumps[t]);
    }
    once(st, "thumpTint", el, 1100, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.25]);
    });
    once(st, "overload", el, 2600, function () {
        tintAll(st.players, [0.8, 0.65, 0.1, 0.5]);
        snd("ZombieGrunt1", 1, 1.4);
    });

    once(st, "explode", el, 3000, function () {
        geyser(st.px, gy + 0.5, st.pz, 280);
        burst(st.px, gy + H * 0.6, st.pz, GOLD, 260, 12);
        burst(st.px, gy + H * 0.6, st.pz, WHITE, 120, 9);
        dust(st.px, gy + 0.3, st.pz, H * 0.7, 240);
        st.rings.push({ t: now, dur: 1200, max: H * 3, next: 0, col: GOLD });
        st.rings.push({ t: now + 150, dur: 1200, max: H * 2.4, next: 0, col: WHITE });
        st.rings.push({ t: now + 300, dur: 1200, max: H * 1.8, next: 0, col: GOLD });
        tintAll(st.players, [1, 1, 1, 0.9]);
        snd("ZombieHurt1", 1, 0.2);
        snd("reaverGrunt", 1, 0.3);
        dropLoot(st);
    });
    once(st, "fade1", el, 3200, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.35]);
    });
    once(st, "fade2", el, 3900, function () {
        tintAll(st.players, [c.tint[0], c.tint[1], c.tint[2], 0.12]);
    });
    once(st, "title", el, 3300, function () {
        titleCard(st, c, "DEFEATED");
        lootMessage(st, c);
        snd("levelup", 1, 1);
    });

    if (el >= 3000 && el < 6100 && now >= st.nextEmber) {
        st.nextEmber = now + 120;
        embers(st.px, gy + H * 1.6, st.pz, H * 1.1, GOLD, 24);
        var a = Math.random() * Math.PI * 2;
        var r = H * (0.4 + Math.random() * 1.2);
        burst(st.px + Math.cos(a) * r, gy + 1 + Math.random() * H * 0.8, st.pz + Math.sin(a) * r, GOLD, 14, 4);
    }
    once(st, "titleOff", el, 6100, function () {
        clearText(st.players);
        tintAll(st.players, null);
    });
}

var DEATH_FN = { j3lue: deathJ3, op: deathOp, sussy: deathSussy };

function endDefeat(type) {
    var st = defeats[type];
    if (!st) return;
    removeSword(st);
    unlockPlayers(st.players, false);
    delete defeats[type];
}

function runDefeat(st, now) {
    var el = now - st.t0;
    DEATH_FN[st.type](st, el, now);
    tickRings(st.rings, now, st.px, st.gy + 0.2, st.pz, st.c);
    if (el >= st.c.deathMs) endDefeat(st.type);
}

function runRitualAll(now) {
    for (var r in rituals) runRitual(rituals[r], now);
}

export function cineTrack(type, id) {
    bossIds[type] = id;
}

export function cineBusy(type) {
    return !!(intros[type] || defeats[type]);
}

export function cineRitual(type, p1, p2) {
    var c = CINE[type];
    if (!c || cineBusy(type)) return;
    var A = arenaInfo(p1, p2);
    rituals[type] = {
        type: type,
        p1: p1,
        p2: p2,
        A: A,
        R: Math.min(14, A.half * 0.6),
        t0: api.now(),
        next: 0,
        nextSnd: 0,
        titled: false,
        cleared: false,
        titleList: []
    };
}

export function cineIntro(type, bossId, p1, p2, players) {
    var c = CINE[type];
    if (!c) return;
    delete rituals[type];
    if (intros[type]) endIntro(type, true);
    var A = arenaInfo(p1, p2);
    var H = 1.8 * c.scale;
    var angle = angleToFirst(players, A.cx, A.cz);
    var locked = lockPlayers(players);
    var now = api.now();

    var st = {
        type: type,
        id: bossId,
        A: A,
        H: H,
        c: c,
        t0: now,
        players: locked,
        angle: angle,
        ev: {},
        rings: [],
        depth: Math.min(7, H * 0.8),
        next: 0,
        nextSnd: 0,
        nextEmber: 0
    };
    intros[type] = st;

    try {
        api.setMobSetting(bossId, "heldItemName", null);
    } catch (e) {}
    try {
        api.setPosition(bossId, [A.cx, A.gy - st.depth, A.cz]);
        api.setVelocity(bossId, 0, 0, 0);
    } catch (e) {}

    setCamera(locked, buildKeyframes(c.introRoute, A, H, A.gy, A.cx, A.cz, angle));
    tintAll(locked, [c.tint[0], c.tint[1], c.tint[2], 0.25]);
    snd("reaverGrunt", 0.8, 0.3);
    try { api.broadcastMessage(c.name.toUpperCase() + " IS AWAKENING!", { color: c.color }); } catch (e) {}
}

export function cineDefeat(type, p1, p2, players, killerName, killerId) {
    var c = CINE[type];
    if (!c) return;
    delete rituals[type];
    if (intros[type]) endIntro(type, true);
    if (defeats[type]) endDefeat(type);
    var A = arenaInfo(p1, p2);
    var H = 1.8 * c.scale;
    var lp = lastPos[type];
    var px = lp ? lp[0] : A.cx;
    var pz = lp ? lp[2] : A.cz;
    px = clamp(px, A.minX + 3, A.maxX - 3);
    pz = clamp(pz, A.minZ + 3, A.maxZ - 3);
    var angle = angleToFirst(players, px, pz);
    var locked = lockPlayers(players);
    var now = api.now();

    var st = {
        type: type,
        A: A,
        H: H,
        c: c,
        gy: A.gy,
        px: px,
        pz: pz,
        t0: now,
        players: locked,
        angle: angle,
        killer: killerName || "A hero",
        killerId: killerId || null,
        lootTotal: 0,
        sword: null,
        ev: {},
        rings: [],
        next: 0,
        nextCol: 0,
        nextEmber: 0
    };
    defeats[type] = st;

    var route = buildKeyframes(c.deathRoute, A, H, A.gy, px, pz, angle);
    for (var i = 0; i < locked.length; i++) {
        var id = locked[i].id;
        var pos = null;
        try { pos = api.getPosition(id); } catch (e) {}
        var kf = route.slice();
        if (pos) {
            kf.push({
                timeMs: c.deathMs,
                position: [pos[0], pos[1] + 1.6, pos[2]],
                lookAt: [px, A.gy + H * 0.4, pz],
                fov: 70
            });
        }
        try {
            api.setClientOption(id, "gameCamera", {
                mode: "path",
                keyframes: kf,
                blendInMs: 250,
                letterbox: true,
                hideHud: true
            });
        } catch (e) {}
    }
}

export function cineAbort(type) {
    delete rituals[type];
    if (intros[type]) endIntro(type, true);
}

export function cineAbortAll() {
    for (var t in rituals) delete rituals[t];
    for (var t2 in intros) endIntro(t2, true);
    for (var t3 in defeats) {
        removeSword(defeats[t3]);
        unlockPlayers(defeats[t3].players, true);
        delete defeats[t3];
    }
}

export function cineTick() {
    var now = api.now();
    for (var t in bossIds) {
        var id = bossIds[t];
        if (!ok(id)) continue;
        var p = null;
        try { p = api.getPosition(id); } catch (e) {}
        if (p && !intros[t]) lastPos[t] = [p[0], p[1], p[2]];
    }
    runRitualAll(now);
    for (var i in intros) runIntro(intros[i], now);
    for (var d in defeats) runDefeat(defeats[d], now);
}
