import { execFileSync } from 'node:child_process';

const releaseTagPattern = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function validateTag(tag, expectedSha, cwd = process.cwd()) {
  if (!releaseTagPattern.test(tag)) throw new Error('Expected a stable tag in the form vX.Y.Z');
  const git = (...args) =>
    execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const ref = `refs/tags/${tag}`;
  if (git('cat-file', '-t', ref) !== 'tag') throw new Error('Release tag must be annotated');
  const sha = git('rev-parse', '--verify', `${ref}^{commit}`);
  if (expectedSha && sha !== expectedSha)
    throw new Error('Tag does not point to the expected commit');
  git('merge-base', '--is-ancestor', sha, 'refs/remotes/origin/main');
  return sha;
}

export function validateRun(run, tag, sha) {
  if (
    run.path !== '.github/workflows/release-candidate.yml' ||
    run.event !== 'push' ||
    run.head_branch !== tag ||
    run.head_sha !== sha ||
    run.status !== 'completed' ||
    run.conclusion !== 'success' ||
    !Number.isSafeInteger(run.run_attempt) ||
    run.run_attempt < 1
  ) {
    throw new Error('Run is not a successful release candidate for this tag and commit');
  }
  return run.run_attempt;
}
