export const radii = {
  xs: 6,
  sm: 12,
  chip: 9999,
  input: 26,
  button: 9999,
  card: 26,
  modal: 28,
  nav: 34,
  full: 9999,
} as const;

export type Radii = typeof radii;
