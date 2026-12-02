const { test, before, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const React = require('react');
const { create, act } = require('react-test-renderer');
const { buildSync } = require('esbuild');
global.IS_REACT_ACT_ENVIRONMENT = true;
let ResourceList, renderer;
const base = 'https://www.swapi.tech/api/planets';
const next = `${base}?page=2&limit=10`;
const response = (names, nextUrl = null) => ({ ok: true, json: async () => ({
  message: 'ok', results: names.map(([uid, name]) => ({ uid, name })),
  next: nextUrl, total_records: 2,
}) });
const texts = () => renderer.root.findAllByType('Text').map(n => n.children.join('')).join(' ');
const button = label => renderer.root.findAllByType('TouchableOpacity').find(n => n.props.accessibilityLabel === label);
const rows = () => renderer.root.findAllByType('Pressable').filter(n => n.props.accessibilityLabel?.startsWith('View '));
async function render(offline, fetcher) {
  global.fetch = fetcher;
  await act(async () => { renderer = create(React.createElement(ResourceList, { resource: 'planets', offline })); });
}
async function connection(offline) {
  await act(async () => renderer.update(React.createElement(ResourceList, { resource: 'planets', offline })));
}
before(() => {
  buildSync({ entryPoints: [path.resolve(__dirname, '../components/ResourceList.js')],
    outfile: path.join(__dirname, 'compiled-offline-list.cjs'), bundle: true, format: 'cjs', platform: 'node',
    loader: { '.js': 'jsx' }, jsx: 'automatic', external: ['react', 'react/jsx-runtime'],
    alias: { 'react-native': path.join(__dirname, 'native-mock.cjs'),
      'react-native-gesture-handler': path.join(__dirname, 'swipe-native-mock.cjs') } });
  ResourceList = require('./compiled-offline-list.cjs').default;
});
afterEach(async () => { if (renderer) await act(async () => renderer.unmount()); renderer = null; });

test('opening offline pauses the request without a spinner or false empty result, then loads on reconnect', async () => {
  let calls = 0;
  await render(true, async () => { calls++; return response([['1', 'Tatooine']]); });
  assert.equal(calls, 0);
  assert.equal(renderer.root.findAllByType('ActivityIndicator').length, 0);
  assert.match(texts(), /Waiting for internet/i);
  assert.doesNotMatch(texts(), /No items were returned/);
  await connection(false);
  assert.equal(calls, 1);
  assert.equal(rows()[0].props.accessibilityLabel, 'View Tatooine');
});

test('disconnecting preserves loaded rows and item details while pausing pagination', async () => {
  let calls = 0;
  await render(false, async () => { calls++; return response([['1', 'Tatooine']], next); });
  await connection(true);
  assert.equal(rows().length, 1);
  assert.ok(!button('Load more'));
  await act(async () => rows()[0].props.onPress());
  assert.match(texts(), /Tatooine/);
  assert.equal(renderer.root.findByType('Modal').props.visible, true);
  assert.equal(calls, 1);
  await connection(false);
  assert.ok(button('Load more'));
  assert.equal(calls, 1, 'successful pages should not be needlessly reloaded');
});

test('disconnect aborts a pending request and ignores its late response before retrying', async () => {
  let finish, signal, calls = 0;
  await render(false, (_url, options) => {
    calls++; signal = options.signal;
    return calls === 1 ? new Promise(resolve => { finish = resolve; }) : Promise.resolve(response([['2', 'Alderaan']]));
  });
  await connection(true);
  assert.equal(signal.aborted, true);
  await act(async () => finish(response([['1', 'Tatooine']])));
  assert.equal(rows().length, 0);
  assert.doesNotMatch(texts(), /Could not load/);
  await connection(false);
  assert.equal(calls, 2);
  assert.equal(rows()[0].props.accessibilityLabel, 'View Alderaan');
});

test('an interrupted next page resumes its URL and retains earlier rows', async () => {
  const urls = []; let signal;
  await render(false, (url, options) => {
    urls.push(url);
    if (urls.length === 2) { signal = options.signal; return new Promise(() => {}); }
    return Promise.resolve(url === next ? response([['2', 'Alderaan']]) : response([['1', 'Tatooine']], next));
  });
  await act(async () => button('Load more').props.onPress());
  await connection(true);
  assert.equal(signal.aborted, true);
  assert.equal(rows().length, 1);
  await connection(false);
  assert.deepEqual(urls, [base, next, next]);
  assert.deepEqual(rows().map(n => n.props.accessibilityLabel), ['View Tatooine', 'View Alderaan']);
});

test('an HTTP service failure while online still offers Retry instead of claiming offline', async () => {
  await render(false, async () => ({ ok: false, status: 503 }));
  assert.match(texts(), /Could not load/);
  assert.ok(button('Retry'));
  assert.doesNotMatch(texts(), /Waiting for internet/);
});
