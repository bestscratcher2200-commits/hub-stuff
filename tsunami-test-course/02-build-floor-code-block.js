// TSUNAMI TEST COURSE — RUN ONLY IN A DISPOSABLE TEST WORLD.
// This overwrites the floor at x=-10..30, y=-5, z=0..64 with Stone.
// Place this Code Block OUTSIDE that floor. See README.md first.
(() => {
  const minX = -10, maxX = 30, floorY = -5, minZ = 0, maxZ = 64;
  const notify = (message) => api.broadcastMessage('[Tsunami test] ' + message);
  let missing = false;
  // Probe one actual block inside every intersecting 32x32 horizontal chunk.
  for (let cx = Math.floor(minX / 32); cx <= Math.floor(maxX / 32); cx++) {
    for (let cz = Math.floor(minZ / 32); cz <= Math.floor(maxZ / 32); cz++) {
      const x = Math.max(minX, cx * 32);
      const z = Math.max(minZ, cz * 32);
      if (!api.isBlockInLoadedChunk(x, floorY, z)) {
        missing = true;
        try { api.getBlock(x, floorY, z); } catch (_) { /* Retry below. */ }
      }
    }
  }
  if (missing) {
    notify('Floor area not loaded yet. Move around the course, wait a moment, and run this block again. No floor changes made.');
    return;
  }
  let completed = 0;
  try {
    // Each rectangle is at most 41 x 8 = 328 blocks.
    for (let z = minZ; z <= maxZ; z += 8) {
      api.setBlockRect([minX, floorY, z], [maxX, floorY, Math.min(z + 7, maxZ)], 'Stone');
      completed++;
    }
    notify('Floor built. Start near x=0 y=-4 z=5; trigger the wave block when ready.');
  } catch (error) {
    notify('Build stopped after ' + completed + ' floor sections: ' + String(error.message || error) + '. The floor may be partial.');
  }
})();
