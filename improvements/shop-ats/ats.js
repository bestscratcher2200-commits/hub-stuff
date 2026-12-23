// Partial derivative of Ocelote's CC0 add-to-shop example; see README.
// Do not connect this example to a production economy.
const createAts = (api, options = {}) => {
  const trades = new Map();
  const blockedPlayers = new Set();
  const maxAmount = options.maxAmount ?? 1000000;
  if (!Number.isSafeInteger(maxAmount) || maxAmount < 1) throw new TypeError('Invalid maxAmount');
  const notify = (player, text) => api.sendOverShopInfo(player, text);
  const keyOf = (category, key) => JSON.stringify([category, key]);
  const parse = row => {
    if (!Array.isArray(row)) throw new TypeError('Trade must be an array');
    const gives = [], takes = []; let values = [];
    for (const value of row) {
      if (typeof value === 'number') {
        if (!Number.isSafeInteger(value) || Math.abs(value) > maxAmount || value === 0) throw new TypeError('Invalid amount');
        values.push(value);
      } else if (typeof value === 'string' && value.length > 0) {
        if (!values.length) values = [1];
        const negative = values[0] < 0;
        // Match upstream: only the first sign determines give or take.
        const nums = values.map(Math.abs).sort((a,b) => a-b), ranges = [];
        for (let i = 0; i < nums.length; i += 2) ranges.push([nums[i], nums[i+1] ?? nums[i]]);
        (negative ? takes : gives).push({item:value, ranges});
        values = [];
      } else throw new TypeError('Invalid trade element');
    }
    if (values.length || (!gives.length && !takes.length)) throw new TypeError('Incomplete trade');
    return {gives, takes};
  };
  const rangeText = ranges => ranges.map(([a,b]) => a === b ? String(a) : `${a}-${b}`).join(' or ');
  const summarize = entries => entries.map(e => `${rangeText(e.ranges)} ${e.item}`).join(', ');
  function register(category, rows) {
    if (typeof category !== 'string' || !category || !Array.isArray(rows)) throw new TypeError('Invalid category or rows');
    const parsed = rows.map(parse); // do not partially register due to invalid row shape
    for (let index = 0; index < parsed.length; index++) {
      const trade = parsed[index], itemKey = `ats-${index}`, mapKey = keyOf(category,itemKey);
      if (trades.has(mapKey)) throw new Error('Trade key already registered');
    }
    for (let index = 0; index < parsed.length; index++) {
      const trade = parsed[index], itemKey = `ats-${index}`, mapKey = keyOf(category,itemKey);
      const giveText = summarize(trade.gives), takeText = summarize(trade.takes);
      const description = giveText && takeText ? `Trade ${takeText} for ${giveText}` : giveText ? `Receive ${giveText} for free` : `Throw away ${takeText}`;
      // Invalidate the key first: an exception after partial native registration must not leave an old trade active.
      trades.delete(mapKey);
      api.createShopItem(category, itemKey, {image:trade.gives[0]?.item || trade.takes[0].item, canBuy:true, amount:1, buyButtonText:'Trade', description, onBoughtMessage:'Processing trade', sell:false, sortPriority:0, customTitle:`Trade ${index+1}`});
      trades.set(mapKey, trade);
    }
  }
  function handlePurchase(player, category, itemKey) {
    const trade = trades.get(keyOf(category, itemKey));
    if (!trade) return false; // let the caller dispatch unrelated shop items
    if (blockedPlayers.has(player)) { notify(player, 'Trading blocked pending administrator review.'); return true; }
    const totals = entries => {
      const result = new Map();
      for (const e of entries) {
        const range = e.ranges[Math.floor(Math.random() * e.ranges.length)];
        const amount = range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
        const total = (result.get(e.item) || 0) + amount;
        if (!Number.isSafeInteger(total) || total > maxAmount) throw Error('Aggregated amount too large');
        result.set(e.item,total);
      }
      return result;
    };
    let takes, gives, before = new Map();
    try {
      takes = totals(trade.takes); gives = totals(trade.gives);
      for (const [item, amount] of takes) {
        const held = api.getInventoryItemAmount(player,item);
        // Negative may signify infinite stock in some API versions; refuse rather than guess.
        if (!Number.isSafeInteger(held) || held < 0) throw Error('Inventory unavailable or infinite');
        if (held < amount) { notify(player, `Insufficient ${item}.`); return true; }
        before.set(item, held);
      }
    } catch (e) { notify(player, 'Trade could not be checked; no changes attempted.'); return true; }
    try {
      for (const [item, amount] of takes) {
        api.removeItemName(player,item,amount);
        const after = api.getInventoryItemAmount(player,item);
        if (!Number.isSafeInteger(after) || after !== before.get(item) - amount) throw Error('Unconfirmed removal');
      }
      for (const [item, amount] of gives) {
        const added = api.giveItem(player,item,amount);
        if (added !== amount) throw Error('Unconfirmed delivery');
      }
    } catch (e) {
      // Calls can mutate and then throw. A retry or automatic refund may duplicate items.
      blockedPlayers.add(player);
      notify(player, 'Trade incomplete or uncertain. Do not retry; contact an administrator.');
      return true;
    }
    notify(player, 'Trade completed.');
    return true;
  }
  return {register, handlePurchase, clearBlocked: player => blockedPlayers.delete(player)};
};
