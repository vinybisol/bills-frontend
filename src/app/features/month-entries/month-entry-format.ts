export function formatAmount(value: number | null): string {
  if (value === null) return '—';
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatSplit(ratio: number): string {
  if (ratio >= 1) return '';
  if (ratio <= 0) return 'Passa por mim';
  if (ratio === 0.5) return 'Dividida';
  return `${Math.round(ratio * 100)}% minha`;
}
