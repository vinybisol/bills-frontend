import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { validateRun, validateTag } from './release-validation.mjs';

const repo = mkdtempSync(join(tmpdir(), 'release-validation-'));
const git = (...args) =>
  execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: 'pipe' }).trim();
git('init', '-b', 'main');
git('config', 'user.name', 'Release Test');
git('config', 'user.email', 'release-test@example.invalid');
git('commit', '--allow-empty', '-m', 'main');
const mainSha = git('rev-parse', 'HEAD');
git('update-ref', 'refs/remotes/origin/main', mainSha);
git('tag', '-a', 'v1.2.3', '-m', 'release');
git('tag', 'v1.2.4');
git('commit', '--allow-empty', '-m', 'unreleased');
git('tag', '-a', 'v1.2.5', '-m', 'unreleased');
after(() => rmSync(repo, { recursive: true, force: true }));

test('accepts an annotated stable release on main', () => {
  assert.equal(validateTag('v1.2.3', mainSha, repo), mainSha);
});

test('rejects malformed or lightweight tags and commits outside main', () => {
  for (const tag of ['v01.2.3', 'v1.2.3-rc.1', 'v1.2', 'v1.2.4', 'v1.2.5']) {
    assert.throws(() => validateTag(tag, undefined, repo), tag);
  }
  assert.throws(() => validateTag('v1.2.3', 'unexpected', repo));
});

test('requires a successful candidate for the exact tag and commit', () => {
  const run = {
    path: '.github/workflows/release-candidate.yml',
    event: 'push',
    head_branch: 'v1.2.3',
    head_sha: mainSha,
    status: 'completed',
    conclusion: 'success',
    run_attempt: 2,
  };
  assert.equal(validateRun(run, 'v1.2.3', mainSha), 2);
  for (const change of [
    { path: '.github/workflows/ci.yml' },
    { event: 'workflow_dispatch' },
    { head_branch: 'v1.2.4' },
    { head_sha: 'different' },
    { status: 'in_progress' },
    { conclusion: 'failure' },
    { run_attempt: 0 },
  ]) {
    assert.throws(() => validateRun({ ...run, ...change }, 'v1.2.3', mainSha));
  }
});
