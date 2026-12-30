import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { openBackMerge } from './back-merge.mjs';

const repo = process.env.GITHUB_REPOSITORY;
if (!repo || !process.env.GITHUB_STEP_SUMMARY) throw new Error('Missing GitHub Actions context');

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim();
const message = openBackMerge({
  compare: () => JSON.parse(gh('api', `repos/${repo}/compare/develop...main`, '--jq', '.ahead_by')),
  findExisting: () => {
    const prs = JSON.parse(
      gh(
        'pr',
        'list',
        '--repo',
        repo,
        '--base',
        'develop',
        '--head',
        'main',
        '--state',
        'open',
        '--json',
        'url',
      ),
    );
    return prs[0]?.url;
  },
  create: () =>
    gh(
      'pr',
      'create',
      '--repo',
      repo,
      '--base',
      'develop',
      '--head',
      'main',
      '--title',
      'Back-merge main em develop',
      '--body',
      'Back-merge aberto automaticamente após deploy. Revise e use **Create a merge commit**. Não apague `main`.',
    ),
});
appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${message}\n`);
