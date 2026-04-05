export const colors = {
  primary: '#6366F1',
  accent: '#22D3EE',
  background: '#0F172A',
  surface: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  border: '#334155',
  error: '#EF4444',
  success: '#22C55E',
  warning: '#FBBF24',
} as const;

export type ColorKey = keyof typeof colors;
