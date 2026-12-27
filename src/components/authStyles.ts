import { StyleSheet } from 'react-native';
import { colors as palette, fontSizes } from '../constants/theme';
export { palette } from '../constants/theme';

export const authStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.paper },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 30 },
  brand: { color: palette.green, fontSize: fontSizes.small, fontWeight: '700', letterSpacing: 3, marginBottom: 12 },
  title: { color: palette.ink, fontSize: fontSizes.hero, lineHeight: 39, fontWeight: '700', marginBottom: 10 },
  subtitle: { color: palette.muted, fontSize: fontSizes.body, lineHeight: 23, marginBottom: 28 },
  formTitle: { color: palette.ink, fontSize: fontSizes.title, fontWeight: '700' },
  label: { color: palette.ink, fontSize: fontSizes.small, fontWeight: '600', marginBottom: 7, marginTop: 14 },
  input: { minHeight: 51, borderWidth: 1, borderColor: palette.line, borderRadius: 14, backgroundColor: palette.white, paddingHorizontal: 15, color: palette.ink, fontSize: fontSizes.body, justifyContent: 'center' },
  cityValue: { color: palette.ink, fontSize: fontSizes.body }, placeholder: { color: '#9AA19B' }, chevron: { position: 'absolute', right: 16, color: palette.muted, fontSize: 20 },
  primary: { minHeight: 54, backgroundColor: palette.green, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  primaryText: { color: palette.white, fontSize: fontSizes.large, fontWeight: '700' },
  secondary: { minHeight: 54, backgroundColor: palette.white, borderColor: palette.line, borderWidth: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  secondaryText: { color: palette.green, fontSize: fontSizes.large, fontWeight: '700' },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 }, linkText: { color: palette.muted, fontSize: fontSizes.body }, linkAction: { color: palette.green, fontSize: fontSizes.body, fontWeight: '700' },
  error: { color: palette.red, fontSize: fontSizes.small, marginTop: 12 },
  section: { color: palette.green, fontWeight: '700', fontSize: fontSizes.small, marginTop: 22, letterSpacing: 1 },
  cityModal: { flex: 1, backgroundColor: palette.paper, padding: 20, paddingTop: 58 }, cityModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, close: { color: palette.green, fontWeight: '700', fontSize: fontSizes.body }, cityRow: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: palette.line }, cityRowText: { color: palette.ink, fontSize: fontSizes.large },
  page: { flex: 1, backgroundColor: palette.paper, paddingHorizontal: 20, paddingTop: 22 }, pageTitle: { color: palette.ink, fontSize: fontSizes.title, fontWeight: '700', marginBottom: 6 }, pageSubtitle: { color: palette.muted, fontSize: fontSizes.body, marginBottom: 18 },
  placeCard: { backgroundColor: palette.white, borderRadius: 17, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E5E6E0' }, placeCategory: { color: palette.green, fontSize: 11, fontWeight: '700', letterSpacing: 1 }, placeName: { color: palette.ink, fontSize: 18, fontWeight: '700', marginTop: 5 }, placeDescription: { color: palette.muted, fontSize: fontSizes.small, lineHeight: 19, marginTop: 6 }, placeAddress: { color: palette.muted, fontSize: 12, marginTop: 8 },
  profileCard: { backgroundColor: palette.white, borderRadius: 18, padding: 18, marginTop: 22 }, profileName: { color: palette.ink, fontSize: fontSizes.title, fontWeight: '700' }, profileDetail: { color: palette.muted, fontSize: fontSizes.body, marginTop: 8 },
});
