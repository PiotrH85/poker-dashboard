export const colors = {
  bg: '#0c1210',
  surface: '#151e1a',
  surface2: '#1d2a24',
  border: '#26362e',
  text: '#eef3f0',
  muted: '#8fa39a',
  felt: '#1f7a4d',
  feltLight: '#2fa067',
  gold: '#d9b44a',
  red: '#e0605a',
  green: '#4cc38a',
  silver: '#b8c2c8',
  bronze: '#c98a55',
};

export const radius = { sm: 8, md: 12, lg: 16, xl: 22 };

export const placeColor = (place: number) =>
  place === 1 ? colors.gold : place === 2 ? colors.silver : place === 3 ? colors.bronze : colors.muted;

export const netColor = (net: number) => (net > 0 ? colors.green : net < 0 ? colors.red : colors.muted);
