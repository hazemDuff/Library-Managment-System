const { test } = require('node:test');
const assert = require('node:assert');
const { makeAcceptKey, makeTextFrame } = require('../utils/websocket.js');

test('the handshake key matches the example in the WebSocket standard', () => {
  // This key pair comes from the official standard (RFC 6455)
  assert.strictEqual(
    makeAcceptKey('dGhlIHNhbXBsZSBub25jZQ=='),
    's3pPLMBiTxaQ9kYGzzhZRbK+xOo='
  );
});

test('a short message gets a 2-byte header', () => {
  const frame = makeTextFrame('hi');

  assert.deepStrictEqual([...frame], [0x81, 2, 0x68, 0x69]);
});

test('a message of 200 bytes uses the extended length', () => {
  const frame = makeTextFrame('a'.repeat(200));

  assert.strictEqual(frame[0], 0x81);
  assert.strictEqual(frame[1], 126);
  assert.strictEqual(frame.readUInt16BE(2), 200);
  assert.strictEqual(frame.length, 204);
});

test('a message that is too long is refused', () => {
  assert.throws(() => makeTextFrame('a'.repeat(70000)), /too long/);
});