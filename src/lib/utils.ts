export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '';
  try {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function getDaysBetween(start?: string, end?: string): number | null {
  if (!start || !end) return null;
  try {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.abs(e.getTime() - s.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  } catch {
    return null;
  }
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  const clean = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return clean.trimEnd() + '…';
}

export function getUniqueLocations(
  memories: { location: string }[]
): string[] {
  const locs = new Set<string>();
  for (const m of memories) {
    if (m.location.trim()) locs.add(m.location.trim());
  }
  return Array.from(locs);
}

export function getUniqueDayLabels(
  memories: { dayLabel: string }[]
): string[] {
  const labels = new Set<string>();
  for (const m of memories) {
    if (m.dayLabel.trim()) labels.add(m.dayLabel.trim());
  }
  return Array.from(labels);
}

