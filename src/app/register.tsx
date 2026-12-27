import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import CityPicker from '../components/CityPicker';
import { authStyles as s, palette } from '../components/authStyles';
import { getAuthErrorMessage, registerUser } from '../services/auth';

export default function RegisterScreen() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirm: '', age: '', city: '' });
  const [error, setError] = useState('');
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const field = (label: string, key: keyof typeof form, options: { secure?: boolean; keyboard?: 'default' | 'email-address' | 'number-pad'; autoCapitalize?: 'none' | 'words' } = {}) => <View key={key}>
    <Text style={s.label}>{label}</Text>
    <TextInput style={s.input} value={form[key]} onChangeText={(value) => update(key, value)} placeholder={label} placeholderTextColor="#9AA19B" secureTextEntry={options.secure} keyboardType={options.keyboard ?? 'default'} autoCapitalize={options.autoCapitalize ?? 'words'} autoCorrect={false} />
  </View>;
  const submit = async () => {
    setError('');
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.password || !form.confirm || !form.age || !form.city) return setError('Lütfen tüm alanları doldur.');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Geçerli bir e-posta adresi yaz.');
    if (form.password.length < 6) return setError('Şifre en az 6 karakter olmalı.');
    if (form.password !== form.confirm) return setError('Şifreler eşleşmiyor.');
    if (Number(form.age) < 13 || Number(form.age) > 120) return setError('Yaşını kontrol edip tekrar yaz.');
    try {
      await registerUser({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(), age: Number(form.age), city: form.city }, form.password);
      router.replace('/(tabs)/home');
    } catch (issue) { setError(getAuthErrorMessage(issue)); }
  };
  return <ScrollView style={s.screen} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
    <Text style={s.brand}>GEZİ REHBERİ</Text><Text style={s.formTitle}>Hesabını oluştur</Text><Text style={[s.subtitle, { marginBottom: 10 }]}>Bilgilerini girerek gezi rehberini kişiselleştir.</Text>
    {field('İsim', 'firstName')}{field('Soy isim', 'lastName')}{field('E-posta', 'email', { keyboard: 'email-address', autoCapitalize: 'none' })}{field('Şifre', 'password', { secure: true, autoCapitalize: 'none' })}{field('Şifre doğrulama', 'confirm', { secure: true, autoCapitalize: 'none' })}{field('Yaş', 'age', { keyboard: 'number-pad' })}
    <Text style={s.label}>Yaşadığın şehir</Text><CityPicker value={form.city} onChange={(city) => update('city', city)} />
    {!!error && <Text style={s.error}>{error}</Text>}
    <Pressable style={s.primary} onPress={() => void submit()}><Text style={s.primaryText}>Kayıt ol</Text></Pressable>
    <View style={s.linkRow}><Text style={s.linkText}>Zaten hesabın var mı? </Text><Text onPress={() => router.replace('/login')} style={[s.linkAction, { color: palette.green }]}>Giriş yap</Text></View>
  </ScrollView>;
}
