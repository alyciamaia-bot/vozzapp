import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffSecs < 60) return 'agora';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  if (diffWeeks < 4) return `${diffWeeks}sem`;
  if (diffMonths < 12) return `${diffMonths}mês`;
  return `${Math.floor(diffMonths / 12)}a`;
}

export function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return count.toString();
}

export const CATEGORIES = [
  'Histórias',
  'Música',
  'Podcast',
  'Pensamentos',
  'Humor',
  'Educação',
  'Desabafo',
  'Notícias',
  'Esportes',
  'Tecnologia',
] as const;

export const CATEGORY_ICONS: Record<string, string> = {
  Histórias: '📖',
  Música: '🎵',
  Podcast: '🎙️',
  Pensamentos: '💭',
  Humor: '😂',
  Educação: '🎓',
  Desabafo: '💬',
  Notícias: '📰',
  Esportes: '⚽',
  Tecnologia: '💻',
};

export function generateMockId(): string {
  return Math.random().toString(36).substr(2, 9);
}
