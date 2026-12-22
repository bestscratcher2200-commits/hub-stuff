// RUN after installing 01-world-code.js. Each activation creates one wave pair.
// The two lanes start at x=0 and x=20, z=60, and travel toward z=4.
(() => {
  if (typeof generateWave !== 'function') {
    api.broadcastMessage('[Tsunami test] Install and save the World Code first.');
    return;
  }
  const result = generateWave(undefined, 0, -4, 60, [0, -4, 4]);
  if (typeof result === 'string') api.broadcastMessage('[Tsunami test] Wave: ' + result);
})();
