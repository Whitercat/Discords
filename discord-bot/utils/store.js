// Store dữ liệu trong bộ nhớ (thay thế database cho đơn giản)
// Khi bot restart, dữ liệu sẽ mất - nếu cần persistent thì thêm MongoDB/SQLite

const store = {
  giveaways: new Map(),      // messageId -> giveaway data
  tickets: new Map(),         // channelId -> ticket data
  fishing: new Map(),         // userId -> fishing session
  countdowns: new Map(),      // id -> countdown data
  userBalances: new Map(),    // userId -> coins
};

// --- GIVEAWAY ---
function createGiveaway(messageId, data) {
  store.giveaways.set(messageId, {
    ...data,
    entries: [],
    ended: false,
    createdAt: Date.now(),
  });
}

function getGiveaway(messageId) {
  return store.giveaways.get(messageId);
}

function joinGiveaway(messageId, userId) {
  const ga = store.giveaways.get(messageId);
  if (!ga || ga.ended) return false;
  if (ga.entries.includes(userId)) return 'already';
  ga.entries.push(userId);
  return true;
}

function endGiveaway(messageId) {
  const ga = store.giveaways.get(messageId);
  if (!ga) return null;
  ga.ended = true;
  return ga;
}

function getAllActiveGiveaways() {
  return [...store.giveaways.entries()].filter(([, v]) => !v.ended);
}

// --- TICKET ---
function createTicket(channelId, data) {
  store.tickets.set(channelId, { ...data, createdAt: Date.now() });
}

function getTicket(channelId) {
  return store.tickets.get(channelId);
}

function closeTicket(channelId) {
  store.tickets.delete(channelId);
}

// --- FISHING ---
function startFishing(userId) {
  store.fishing.set(userId, { startedAt: Date.now() });
}

function isFishing(userId) {
  return store.fishing.has(userId);
}

function stopFishing(userId) {
  store.fishing.delete(userId);
}

// --- COINS ---
function getCoins(userId) {
  return store.userBalances.get(userId) || 0;
}

function addCoins(userId, amount) {
  const current = getCoins(userId);
  store.userBalances.set(userId, current + amount);
  return current + amount;
}

function removeCoins(userId, amount) {
  const current = getCoins(userId);
  if (current < amount) return false;
  store.userBalances.set(userId, current - amount);
  return current - amount;
}

module.exports = {
  createGiveaway, getGiveaway, joinGiveaway, endGiveaway, getAllActiveGiveaways,
  createTicket, getTicket, closeTicket,
  startFishing, isFishing, stopFishing,
  getCoins, addCoins, removeCoins,
};
