import { Platform } from 'react-native';

/** Canonical color, spacing, radius, and shadow tokens for the GoAlong V3 design system. */
export const V3_COLORS = {
  canvas: '#F6F7FC',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  inkPrimary: '#182235',
  inkNavyMark: '#1B2538',
  inkSecondary: '#5B6577',
  inkMuted: '#64748B',
  inkSubtle: '#94A3B8',
  brandOrange: '#FF7100',
  irisAccent: '#5046E5',
  warmIvory: '#FFF5E4',
  warmPeachPill: '#FFF3E0',
  warmBorder: '#FDE2B8',
  warmText: '#6E4212',
  border: '#E2E8F0',
  hairline: '#DCE1EC',
  errorBg: '#FEF2F2',
  errorBorder: '#FECACA',
  errorText: '#DC2626',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',
  successText: '#047857',
} as const;

export const V3_RADII = {
  pill: 9999,
  card: 18,
  input: 16,
  otpCell: 14,
  checkbox: 6,
} as const;

export const V3_SHADOWS = {
  subtleCard: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 3,
    },
    android: {
      elevation: 1,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.04,
      shadowRadius: 3,
    },
  }),
  floatingPill: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
    android: {
      elevation: 4,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
  }),
} as const;

