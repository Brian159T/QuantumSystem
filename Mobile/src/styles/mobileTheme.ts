export const MOBILE_THEME = {
  primary: '#172B36',
  navy: '#0D283A',
  blue: '#28658E',
  sky: '#80B9DE',
  background: '#EAF1F8',
  backgroundLight: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceTint: '#F5F8FC',
  border: '#DCE5EF',
  text: '#102333',
  muted: '#52677A',
  success: '#16803D',
  warning: '#B66A00',
  danger: '#D92D45',
} as const;

export const mobileCardShadow = {
  shadowColor: MOBILE_THEME.primary,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 10,
  elevation: 3,
};
