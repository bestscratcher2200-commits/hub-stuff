//MIT LICENSE
//Copyright (c) [2026] [kentaki]

let skyInclination = 0;
const skySpeed = 0.00001;
let isDay = true;
let starEntities = new Map();
let lastSkyColor = new Map();

let nowWeather = null;
const weatherEntities = new Map();
// Configure trusted permanent player database IDs to enable /time and /weather.
const WEATHER_ADMIN_DB_IDS = [];
function canControlWeather(playerId) {
  try { const id = api.getPlayerDbId(playerId); return id != null && WEATHER_ADMIN_DB_IDS.includes(id); }
  catch (_) { return false; }
}
function deleteEntity(id) { if (id != null) try { api.deleteMeshEntity(id); } catch (_) {} }
function clearPlayerEffects(playerId) {
  deleteEntity(weatherEntities.get(playerId)); weatherEntities.delete(playerId);
  deleteEntity(starEntities.get(playerId)); starEntities.delete(playerId);
  lastSkyColor.delete(playerId);
}

S={t:{},g:{},c:0,o:0,i:0,d:{get false(){let t=S.t[S.c];do{let e=3*S.i;[t[e],S=>S][+(t[e+2]<S.g[t[e+1]])]()}while(++S.i<t.length/3);delete S.t[S.c],S.i=0}},run(t,e,l){let c=S.c-~e-1,g=S.t[c]=[S.t[c],[]][+!S.t[c]],i=g.length;g[i]=t,g[i+1]=[l,"0"][+!l],g[i+2]=S.o++},stop(t){S.g[t]=S.o++}};

function hexToRgb(hex) {
  hex = hex.replace("#", "");
  return [
    parseInt(hex.substring(0, 2), 16),
    parseInt(hex.substring(2, 4), 16),
    parseInt(hex.substring(4, 6), 16)
  ];
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b]
    .map(v => Math.round(v).toString(16).padStart(2, "0"))
    .join("");
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(c1, c2, t) {
  return [
    lerp(c1[0], c2[0], t),
    lerp(c1[1], c2[1], t),
    lerp(c1[2], c2[2], t)
  ];
}

function SkyLightColor(playerId, inclination) {
  const night    = hexToRgb("#000000");
  const dawn     = hexToRgb("#e1edf7");
  const day      = hexToRgb("#ffffff");
  const dusk     = hexToRgb("#F6B483");
  const twilight = hexToRgb("#72689b");
  let hex;
    
  if (inclination < -0.25) {
    let t = (inclination + 0.5) / 0.25;
    hex = rgbToHex(...lerpColor(night, dawn, t));
  } else if (inclination < -0.1) {
    let t = (inclination + 0.25) / 0.15;
    hex = rgbToHex(...lerpColor(dawn, day, t));
  } else if (inclination < 0.25) {
    hex = rgbToHex(...day);
  } else if (inclination < 0.4) {
    let t = (inclination - 0.25) / 0.15;
    hex = rgbToHex(...lerpColor(day, dusk, t));
  } else if (inclination < 0.48) {
    let t = (inclination - 0.4) / 0.08;
    hex = rgbToHex(...lerpColor(dusk, twilight, t));
  } else {
    let t = (inclination - 0.48) / 0.02;
    hex = rgbToHex(...lerpColor(twilight, night, t));
  }

  if (lastSkyColor.get(playerId) !== hex) {
    api.setClientOption(playerId, "skyLightColourOverride", hex);
    lastSkyColor.set(playerId, hex);
  }
}

function spawnStars(playerId) {
  const blockId = api.attemptCreateMeshEntity("ParticleEmitter", {
    texture: "glint",
    minLifeTime: 1, maxLifeTime: 20,
    emitRate: 100,
    minEmitPower: 0, maxEmitPower: 0,
    minSize: 2, maxSize: 4,
    gravity: [0, 0, 0],
    width: 3000, height: 1, depth: 3000,
    dir1: [0, -1, 0],
    dir2: [0, -1, 0],
    colorGradients: [
      { timeFraction: 0, minColor: [255, 255, 255, 1],   maxColor: [255, 255, 255, 1] },
      { timeFraction: 1, minColor: [255, 255, 255, 0.4], maxColor: [255, 255, 255, 0.7] }
    ],
    velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
    blendMode: 1,
    hideDist: 1000,
  });
  if (blockId) {
    try { api.addFollowingEntityToPlayer(playerId, blockId, [0, 150, 0]); }
    catch (_) { deleteEntity(blockId); return null; }
  }
  return blockId;
}

function timeToSky(hours) {
  if (hours >= 6 && hours < 18) {
    const t = (hours - 6) / 12;
    return { inclination: t - 0.5, day: true };
  } else {
    const h = hours >= 18 ? hours - 18 : hours + 6;
    const t = h / 12;
    return { inclination: t - 0.5, day: false };
  }
}

function spawnWeatherMob(playerId, isRain) {
  const colorGradients = isRain ? [
    { timeFraction: 0, minColor: [150, 180, 255, 0.8], maxColor: [180, 200, 255, 1] },
    { timeFraction: 1, minColor: [150, 180, 255, 0.1], maxColor: [180, 200, 255, 0.2] },
  ] : [
    { timeFraction: 0, minColor: [255, 255, 255, 0.8], maxColor: [255, 255, 255, 1] },
    { timeFraction: 1, minColor: [255, 255, 255, 0.1], maxColor: [255, 255, 255, 0.2] },
  ];
  const texture = isRain ? "drift" : "critical_hit";
  const dir1    = isRain ? [0, -1, 0] : [0.2, -1, 0];
  const dir2    = isRain ? [0, -1, 0] : [-0.2, -1, 0];

  const blockId = api.attemptCreateMeshEntity("ParticleEmitter", {
    dir1, dir2, texture,
    minLifeTime: 10, maxLifeTime: 20,
    emitRate: 1000,
    minEmitPower: 50, maxEmitPower: 50,
    minSize: 0.3, maxSize: 0.5,
    gravity: [0, -20, 0],
    width: 50, height: 1, depth: 50,
    colorGradients,
    velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
    blendMode: 1,
    hideDist: 1000,
  });
  if (blockId) {
    try { api.addFollowingEntityToPlayer(playerId, blockId, [0, 25, 0]); }
    catch (_) { deleteEntity(blockId); return; }
    weatherEntities.set(playerId, blockId);
    api.setClientOption(playerId, "cameraTint", [0.7, 0.7, 0.75, 0.25]);
  } else {
    api.log("天候エンティティの生成に失敗しました");
  }
}

function clearWeather() {
  weatherEntities.forEach(id => deleteEntity(id));
  starEntities.forEach(id => deleteEntity(id));
  weatherEntities.clear();
  starEntities.clear();

  api.getPlayerIds().forEach(id => {
    api.setClientOption(id, "cameraTint", [0, 0, 0, 0]);
    api.setClientOption(id, "fogChunkDistanceOverride", 10)
  });
}

function setWeather(type) {
  if (nowWeather === type) return;
  clearWeather();
  nowWeather = type;
  if (type === "rain" || type === "snow") {
    api.getPlayerIds().forEach(playerId => {
      api.setClientOption(playerId, "fogChunkDistanceOverride", -0.1)
      spawnWeatherMob(playerId, type === "rain")
    });
  }else if(type === "clear"){
    if(!isDay){
      api.getPlayerIds().forEach(playerId => {
        const starId = spawnStars(playerId);
        if (starId) {
          starEntities.set(playerId, starId);
        }
      });
    }
  }
}

onPlayerJoin = (playerId) => {
  api.setClientOption(playerId, "lightingOverride", true);
  api.setClientOption(playerId, "cameraTint", [0, 0, 0, 0]);
  if (nowWeather === "rain" || nowWeather === "snow") {
    api.setClientOption(playerId, "fogChunkDistanceOverride", -0.1);
    if (!weatherEntities.has(playerId)) spawnWeatherMob(playerId, nowWeather === "rain");
  }
};
onPlayerLeave = playerId => { clearPlayerEffects(playerId); };
onClose = () => {
  weatherEntities.forEach(id => deleteEntity(id)); weatherEntities.clear();
  starEntities.forEach(id => deleteEntity(id)); starEntities.clear();
  lastSkyColor.clear();
};

playerCommand = (playerId, command) => {
  const timeMatch = command.match(/^time set (\d{1,2}):(\d{2})$/);
  if (timeMatch) {
    if (!canControlWeather(playerId)) { api.sendMessage(playerId, "Not authorized."); return true; }
    const hh = Number(timeMatch[1]), mm = Number(timeMatch[2]);
    if (hh > 23 || mm > 59) { api.sendMessage(playerId, "Use a time from 00:00 to 23:59."); return true; }
    const hours = hh + mm / 60;
    const { inclination, day } = timeToSky(hours);
    skyInclination = inclination;
    isDay = day;
    api.getPlayerIds().forEach(id => {
      if (isDay) {
        SkyLightColor(id, skyInclination);
      } else {
        api.setClientOption(id, "skyLightColourOverride", "#000000");
        lastSkyColor.set(id, "#000000");
      }
    });
    api.sendMessage(playerId, `時刻を ${timeMatch[1]}:${timeMatch[2]} に設定しました`);
    return true;
  }

  const weatherMatch = command.match(/^weather (rain|snow|clear)$/);
  if (weatherMatch) {
    if (!canControlWeather(playerId)) { api.sendMessage(playerId, "Not authorized."); return true; }
    const type = weatherMatch[1];
    setWeather(type);
    api.sendMessage(playerId, `天候を ${type} に設定しました`);
    return true;
  }
};

tick = (dt) => {
  S.d[!S.t[S.c]], S.c++;
  if (typeof dt === "number" && Number.isFinite(dt) && dt >= 0) {
    const phase = skyInclination + 0.5 + skySpeed * dt;
    // Once wrap counts exceed safe integer precision, parity cannot be known.
    if (Number.isFinite(phase) && phase <= Number.MAX_SAFE_INTEGER) {
      const wraps = Math.floor(phase);
      skyInclination = phase - wraps - 0.5;
      if (wraps % 2 === 1) isDay = !isDay;
    }
  }
  for (const id of api.getPlayerIds()) {
    const isCloud = nowWeather === "rain" || nowWeather === "snow";
    const turbidity = isCloud ? 1000 : 1;

    if (isDay) {
      if (isCloud) {
        const weatherShadowColor = "#717375";

        if (lastSkyColor.get(id) !== weatherShadowColor) {
          api.setClientOption(
            id,
            "skyLightColourOverride",
            weatherShadowColor
          );
          lastSkyColor.set(id, weatherShadowColor);
        }
      } else {
        SkyLightColor(id, skyInclination);
      }

      api.setClientOption(id, "skyBox", {
        type: "earth",
        inclination: skyInclination,
        turbidity,
        luminance: isCloud ? 0 : 0.75,
        azimuth: isCloud ? 0.2 : 0,
        infiniteDistance: false,
        vertexTint: [255,255,255],
      });

      if (starEntities.has(id)) {
        api.deleteMeshEntity(starEntities.get(id));
        starEntities.delete(id);
      }
    } else {
      if (!isCloud && !starEntities.has(id)) {
        const starId = spawnStars(id);
        if (starId) starEntities.set(id, starId);
      } else if (isCloud && starEntities.has(id)) {
        deleteEntity(starEntities.get(id)); starEntities.delete(id);
      }
      api.setClientOption(id, "skyBox", {
        type: "earth",
        inclination: skyInclination,
        turbidity,
        luminance: 0,
        azimuth: isCloud ? 0.2 : 2,
        infiniteDistance: false,
        vertexTint: isCloud ? [66, 66, 66] : [8, 16, 35],
      });
    }
  }
};
