import { StyleSheet } from 'react-native';

export const palette = { paper: '#F2F0E8', green: '#38543F', ink: '#25332A', muted: '#7E877F', line: '#D9DDD5', white: '#FFFFFF', red: '#A9443F' };
export const authStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.paper },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 30 },
  brand: { color: palette.green, fontSize: 13, fontWeight: '700', letterSpacing: 3, marginBottom: 12 },
  title: { color: palette.ink, fontSize: 32, lineHeight: 39, fontWeight: '700', marginBottom: 10 },
  subtitle: { color: palette.muted, fontSize: 15, lineHeight: 23, marginBottom: 28 },
  formTitle: { color: palette.ink, fontSize: 23, fontWeight: '700' },
  label: { color: palette.ink, fontSize: 13, fontWeight: '600', marginBottom: 7, marginTop: 14 },
  input: { minHeight: 51, borderWidth: 1, borderColor: palette.line, borderRadius: 14, backgroundColor: palette.white, paddingHorizontal: 15, color: palette.ink, fontSize: 15, justifyContent: 'center' },
  cityValue: { color: palette.ink, fontSize: 15 }, placeholder: { color: '#9AA19B' }, chevron: { position: 'absolute', right: 16, color: palette.muted, fontSize: 20 },
  primary: { minHeight: 54, backgroundColor: palette.green, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  primaryText: { color: palette.white, fontSize: 16, fontWeight: '700' },
  secondary: { minHeight: 54, backgroundColor: palette.white, borderColor: palette.line, borderWidth: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  secondaryText: { color: palette.green, fontSize: 16, fontWeight: '700' },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 }, linkText: { color: palette.muted, fontSize: 14 }, linkAction: { color: palette.green, fontSize: 14, fontWeight: '700' },
  error: { color: palette.red, fontSize: 13, marginTop: 12 },
  section: { color: palette.green, fontWeight: '700', fontSize: 13, marginTop: 22, letterSpacing: 1 },
  cityModal: { flex: 1, backgroundColor: palette.paper, padding: 20, paddingTop: 58 }, cityModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, close: { color: palette.green, fontWeight: '700', fontSize: 15 }, cityRow: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: palette.line }, cityRowText: { color: palette.ink, fontSize: 16 },
  page: { flex: 1, backgroundColor: palette.paper, paddingHorizontal: 20, paddingTop: 22 }, pageTitle: { color: palette.ink, fontSize: 27, fontWeight: '700', marginBottom: 6 }, pageSubtitle: { color: palette.muted, fontSize: 14, marginBottom: 18 },
  placeCard: { backgroundColor: palette.white, borderRadius: 17, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E5E6E0' }, placeCategory: { color: palette.green, fontSize: 11, fontWeight: '700', letterSpacing: 1 }, placeName: { color: palette.ink, fontSize: 18, fontWeight: '700', marginTop: 5 }, placeDescription: { color: palette.muted, fontSize: 13, lineHeight: 19, marginTop: 6 }, placeAddress: { color: palette.muted, fontSize: 12, marginTop: 8 },
  profileCard: { backgroundColor: palette.white, borderRadius: 18, padding: 18, marginTop: 22 }, profileName: { color: palette.ink, fontSize: 21, fontWeight: '700' }, profileDetail: { color: palette.muted, fontSize: 14, marginTop: 8 },
});
