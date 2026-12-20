import assert from 'node:assert/strict';
import test from 'node:test';
import { createZipBlob } from '../src/core/zip.ts';

test('createZipBlob builds a valid ZIP archive with expected headers and filename', async () => {
  const payload = new TextEncoder().encode('hello s-toolbox');
  const blob = createZipBlob([{ name: 'hello.txt', data: payload }]);

  assert.equal(blob.type, 'application/zip');
  const bytes = new Uint8Array(await blob.arrayBuffer());

  // Local file header signature: PK\x03\x04
  assert.deepEqual(Array.from(bytes.slice(0, 4)), [0x50, 0x4b, 0x03, 0x04]);

  // End of central directory signature: PK\x05\x06 (last 22 bytes when comment is empty)
  const eocdOffset = bytes.length - 22;
  assert.deepEqual(Array.from(bytes.slice(eocdOffset, eocdOffset + 4)), [0x50, 0x4b, 0x05, 0x06]);

  const text = new TextDecoder().decode(bytes);
  assert.ok(text.includes('hello.txt'));
  assert.ok(text.includes('hello s-toolbox'));
});
