const Store = require('electron-store');
const schema = { lastCredentials: { type: 'object', default: {} } };
const s = new Store({ schema });
module.exports = { get: (k) => s.get(k), set: (k, v) => s.set(k, v) };
