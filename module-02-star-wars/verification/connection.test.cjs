const { test, before, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { create, act } = require('react-test-renderer');
const { buildSync } = require('esbuild');
const { network } = require('./netinfo-mock.cjs');
const { __appState: appState } = require('./native-mock.cjs');
global.IS_REACT_ACT_ENVIRONMENT = true;
let ConnectionProvider, ConnectionStatus, useConnection, renderer;
const texts = () => renderer.root.findAllByType('Text').map(n => n.children.join('')).join(' ');
const checkButton = () => renderer.root.findAllByType('Pressable').find(n => n.props.accessibilityLabel === 'Check connection');
function Screen() {
  const { offline } = useConnection();
  return React.createElement(React.Fragment, null, React.createElement(ConnectionStatus),
    React.createElement('Text', null, offline ? 'requests paused' : 'requests allowed'));
}
async function render(state) {
  network.reset(state);
  await act(async () => { renderer = create(React.createElement(ConnectionProvider, null, React.createElement(Screen))); });
}
before(() => {
  const nativeMock = path.join(__dirname, 'native-mock.cjs');
  const netMock = path.join(__dirname, 'netinfo-mock.cjs');
  buildSync({ entryPoints: [path.resolve(__dirname, '../components/ConnectionStatus.js')],
    outfile: path.join(__dirname, 'compiled-connection.cjs'), bundle: true, format: 'cjs', platform: 'node',
    loader: { '.js': 'jsx' }, jsx: 'automatic', external: ['react', 'react/jsx-runtime', nativeMock, netMock],
    alias: { 'react-native': nativeMock, '@react-native-community/netinfo': netMock } });
  ({ ConnectionProvider, useConnection, default: ConnectionStatus } = require('./compiled-connection.cjs'));
});
afterEach(async () => { if (renderer) await act(async () => renderer.unmount()); renderer = null; });

for (const state of [{ isConnected: false, isInternetReachable: null }, { isConnected: true, isInternetReachable: false }]) {
  test(`warns and pauses requests when connectivity is ${JSON.stringify(state)}`, async () => {
    await render(state);
    assert.match(texts(), /requests paused/);
    assert.match(texts(), /offline|Connection unavailable/i);
    assert.match(texts(), /Wi-Fi|mobile data/i);
    assert.ok(checkButton());
    assert.ok(renderer.root.findAll(n => n.props.accessibilityRole === 'alert').length);
    await act(async () => network.emit({ isConnected: true, isInternetReachable: true }));
    assert.match(texts(), /requests allowed/);
    assert.ok(!checkButton());
  });
}
test('unknown reachability does not falsely label an available connection offline', async () => {
  await render({ isConnected: true, isInternetReachable: null });
  assert.match(texts(), /requests allowed/);
  assert.ok(!checkButton());
});
test('Check connection waits for a fresh result and recovers when internet returns', async () => {
  await render({ isConnected: false, isInternetReachable: false });
  let finish;
  network.refreshResult = new Promise(resolve => { finish = resolve; });
  await act(async () => { checkButton().props.onPress(); });
  assert.equal(network.refreshes, 1);
  assert.equal(checkButton().props.disabled, true);
  await act(async () => finish({ isConnected: true, isInternetReachable: true }));
  assert.ok(!checkButton());
  assert.match(texts(), /requests allowed/);
});
test('a failed recheck preserves the warning and restores the Check connection button', async () => {
  await render({ isConnected: true, isInternetReachable: false });
  network.refreshResult = { then(_resolve, reject) { reject(new Error('probe failed')); } };
  await act(async () => { await checkButton().props.onPress(); });
  assert.match(texts(), /requests paused/);
  assert.equal(checkButton().props.disabled, false);
});
test('returning from device settings refreshes status and unmount removes listeners', async () => {
  await render({ isConnected: true, isInternetReachable: true });
  await act(async () => appState.emit('background'));
  assert.equal(network.refreshes, 0);
  await act(async () => appState.emit('active'));
  assert.equal(network.refreshes, 1);
  await act(async () => renderer.unmount()); renderer = null;
  assert.equal(appState.listeners.size, 0);
  assert.equal(network.listeners.size, 0);
});
