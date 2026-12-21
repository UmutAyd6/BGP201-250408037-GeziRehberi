import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { authStyles as s } from '../components/authStyles';

export default function WelcomeScreen() {
  return <View style={[s.screen, { justifyContent: 'center', padding: 26 }]}>
    <Text style={s.brand}>GEZİ REHBERİ</Text>
    <Text style={[s.title, { fontSize: 38, lineHeight: 46 }]}>Yeni yerler keşfetmeye hazır mısın?</Text>
    <Text style={s.subtitle}>Şehirlerin hikâyelerini, gezi noktalarını ve rotalarını tek yerde bul.</Text>
    <View style={{ height: 80, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}><Text style={{ fontSize: 50 }}>⌖</Text></View>
    <Pressable style={s.primary} onPress={() => router.push('/register')}><Text style={s.primaryText}>Kayıt ol</Text></Pressable>
    <Pressable style={s.secondary} onPress={() => router.push('/login')}><Text style={s.secondaryText}>Giriş yap</Text></Pressable>
  </View>;
}
