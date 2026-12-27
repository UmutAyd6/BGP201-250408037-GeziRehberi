import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { authStyles as s } from '../components/authStyles';
import { getAuthErrorMessage, loginUser } from '../services/auth';

export default function LoginScreen() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState('');
  const submit = async () => { setError(''); try { await loginUser(email, password); router.replace('/(tabs)/home'); } catch (issue) { setError(getAuthErrorMessage(issue)); } };
  return <ScrollView style={s.screen} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
    <Text style={s.brand}>GEZİ REHBERİ</Text><Text style={s.formTitle}>Tekrar hoş geldin</Text><Text style={s.subtitle}>Devam etmek için hesabına giriş yap.</Text>
    <Text style={s.label}>E-posta</Text><TextInput style={s.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} placeholder="E-posta" placeholderTextColor="#9AA19B" />
    <Text style={s.label}>Şifre</Text><TextInput style={s.input} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Şifre" placeholderTextColor="#9AA19B" />
    {!!error && <Text style={s.error}>{error}</Text>}
    <Pressable style={s.primary} onPress={() => void submit()}><Text style={s.primaryText}>Giriş yap</Text></Pressable>
    <View style={s.linkRow}><Text style={s.linkText}>Hesabın yok mu? </Text><Text style={s.linkAction} onPress={() => router.replace('/register')}>Kayıt ol</Text></View>
    <View style={[s.linkRow, { marginTop: 24 }]}><Text style={s.linkText}>Geliştirici misin? </Text><Text style={s.linkAction} onPress={() => router.push('/developer/login')}>Geliştirici girişi</Text></View>
  </ScrollView>;
}
