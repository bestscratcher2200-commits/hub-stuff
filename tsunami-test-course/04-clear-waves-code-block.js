// Optional: removes waves owned by this Tsunami script, not the stone floor.
(() => {
  if (typeof Tsunami === 'undefined' || typeof Tsunami.clearWaves !== 'function') {
    api.broadcastMessage('[Tsunami test] Install and save the World Code first.');
    return;
  }
  Tsunami.clearWaves();
  api.broadcastMessage('[Tsunami test] Cleared this script\'s waves.');
})();
