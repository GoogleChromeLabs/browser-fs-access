import assert from 'node:assert/strict';
import test from 'node:test';
import fileSave from '../src/fs-access/file-save.mjs';

test('reusing save options does not carry over the previous file type', async (t) => {
  const options = { mimeTypes: ['text/plain'] };
  const pickers = [];
  const cancel = new DOMException('Cancelled', 'AbortError');
  globalThis.window = {
    showSaveFilePicker(picker) {
      pickers.push(picker);
      throw cancel;
    },
  };
  t.after(() => delete globalThis.window);

  for (const type of ['text/html', 'text/csv']) {
    await assert.rejects(fileSave(new Blob([], { type }), options), cancel);
  }

  assert.deepEqual(Object.keys(pickers[1].types[0].accept), [
    'text/plain',
    'text/csv',
  ]);
  assert.equal(pickers[1].suggestedName, 'Untitled');
  assert.deepEqual(options, { mimeTypes: ['text/plain'] });
});
