export interface ColorPalette {
  background: string;
  surface: string;
  card: string;
  glassSurface: string;
  glassPill: string;
  glassHighlight: string;
  primary: string;
  primaryTextOnAccent: string;
  accentSurface: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderFocus: string;
  success: string;
  warning: string;
  error: string;
  overlay: string;
  skeletonHighlight: string;
  skeletonBackground: string;
  inputBackground: string;
}

export const darkColors: ColorPalette = {
  background: '#101418',
  surface: '#20262B',
  card: 'rgba(32, 38, 43, 0.88)',
  glassSurface: 'rgba(32, 38, 43, 0.84)',
  glassPill: 'rgba(32, 38, 43, 0.94)',
  glassHighlight: 'rgba(245, 247, 250, 0.12)',
  primary: '#D9F4C7',
  primaryTextOnAccent: '#101418',
  accentSurface: 'rgba(217, 244, 199, 0.13)',
  textPrimary: '#F5F7FA',
  textSecondary: '#A4ADB6',
  textMuted: '#727C86',
  border: 'rgba(245, 247, 250, 0.08)',
  borderFocus: '#D9F4C7',
  success: '#4ADE80',
  warning: '#FBBF24',
  error: '#F87171',
  overlay: 'rgba(0, 0, 0, 0.65)',
  skeletonHighlight: '#2B3239',
  skeletonBackground: '#181D22',
  inputBackground: 'rgba(32, 38, 43, 0.94)',
};

export const lightColors: ColorPalette = {
  background: '#F5F6F8',
  surface: '#FFFFFF',
  card: 'rgba(255, 255, 255, 0.92)',
  glassSurface: 'rgba(255, 255, 255, 0.86)',
  glassPill: 'rgba(255, 255, 255, 0.95)',
  glassHighlight: 'rgba(255, 255, 255, 0.98)',
  primary: '#182820',
  primaryTextOnAccent: '#FFFFFF',
  accentSurface: 'rgba(24, 40, 32, 0.08)',
  textPrimary: '#15191E',
  textSecondary: '#737C87',
  textMuted: '#9AA2AC',
  border: 'rgba(21, 25, 30, 0.07)',
  borderFocus: '#182820',
  success: '#1E7A4D',
  warning: '#B45309',
  error: '#C93B3B',
  overlay: 'rgba(16, 20, 24, 0.45)',
  skeletonHighlight: '#FFFFFF',
  skeletonBackground: '#EAECEF',
  inputBackground: '#FFFFFF',
};
