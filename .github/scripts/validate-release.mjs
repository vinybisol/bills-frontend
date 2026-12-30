import { readFileSync } from 'node:fs';
import { validateRun, validateTag } from './release-validation.mjs';

try {
  const [command, tag, sha] = process.argv.slice(2);
  if (command === 'tag') {
    console.log(validateTag(tag, sha));
  } else if (command === 'run') {
    console.log(validateRun(JSON.parse(readFileSync(0, 'utf8')), tag, sha));
  } else {
    throw new Error('Unknown validation command');
  }
} catch (error) {
  console.error(`Release validation failed: ${error.message}`);
  process.exitCode = 1;
}
