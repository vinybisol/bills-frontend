import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openBackMerge } from './back-merge.mjs';

test('does not open a PR when main is already included in develop', () => {
  const result = openBackMerge({
    compare: () => 0,
    findExisting: () => assert.fail('must not query PRs'),
    create: () => assert.fail('must not create a PR'),
  });
  assert.match(result, /nothing to back-merge/);
});

test('does not duplicate an existing back-merge PR', () => {
  const result = openBackMerge({
    compare: () => 2,
    findExisting: () => 'https://github.com/example/repo/pull/1',
    create: () => assert.fail('must not create a duplicate PR'),
  });
  assert.match(result, /already open/);
});

test('opens a PR when main has unmerged commits', () => {
  let created = 0;
  const result = openBackMerge({
    compare: () => 1,
    findExisting: () => undefined,
    create: () => {
      created++;
      return 'https://github.com/example/repo/pull/2';
    },
  });
  assert.equal(created, 1);
  assert.match(result, /pull\/2/);
});

test('fails safely on an invalid comparison or API error', () => {
  const handlers = {
    findExisting: () => undefined,
    create: () => assert.fail('must not create a PR'),
  };
  assert.throws(() => openBackMerge({ ...handlers, compare: () => undefined }));
  assert.throws(() =>
    openBackMerge({
      ...handlers,
      compare: () => {
        throw new Error('API error');
      },
    }),
  );
});
