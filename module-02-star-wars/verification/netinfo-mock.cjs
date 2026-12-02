const React = require('react');
const network = exports.network = {
  state: { isConnected: true, isInternetReachable: true }, listeners: new Set(), refreshes: 0, refreshResult: null,
  emit(state) { this.state = state; for (const listener of this.listeners) listener(); },
  reset(state) { this.state = state; this.refreshes = 0; this.refreshResult = null; },
};
exports.useNetInfo = () => React.useSyncExternalStore(
  callback => { network.listeners.add(callback); return () => network.listeners.delete(callback); },
  () => network.state,
);
exports.refresh = async () => {
  network.refreshes++;
  const result = await (network.refreshResult ?? network.state);
  network.emit(result);
  return result;
};
