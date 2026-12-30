export function openBackMerge({ compare, findExisting, create }) {
  const ahead = compare();
  if (!Number.isSafeInteger(ahead) || ahead < 0) {
    throw new Error('Invalid comparison result');
  }
  if (ahead === 0) return 'main is already contained in develop; nothing to back-merge.';

  const existing = findExisting();
  if (existing) return `Back-merge already open: ${existing}`;

  return `Back-merge opened: ${create()}`;
}
