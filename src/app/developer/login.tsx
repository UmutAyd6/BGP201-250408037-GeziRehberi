import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput } from 'react-native';
import { router } from 'expo-router';
import { authStyles as s } from '../../components/authStyles';
import { getAuthErrorMessage, loginDeveloper } from '../../services/auth';

export default function DeveloperLoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    try {
      await loginDeveloper(email, password);
      router.replace('/developer');
    } catch (issue) {
      setError(getAuthErrorMessage(issue));
    }
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <Text style={s.brand}>GEZİ REHBERİ · YÖNETİM</Text>
      <Text style={s.formTitle}>Geliştirici girişi</Text>
      <Text style={s.subtitle}>Bu giriş yalnızca yetkili geliştirici hesabı içindir.</Text>
      <Text style={s.label}>E-posta</Text>
      <TextInput style={s.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} placeholder="Geliştirici e-postası" placeholderTextColor="#9AA19B" />
      <Text style={s.label}>Şifre</Text>
      <TextInput style={s.input} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Şifre" placeholderTextColor="#9AA19B" />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Pressable style={s.primary} onPress={() => void submit()}><Text style={s.primaryText}>Geliştirici olarak giriş yap</Text></Pressable>
      <Text style={[s.linkAction, { textAlign: 'center', marginTop: 20 }]} onPress={() => router.replace('/login')}>Kullanıcı girişine dön</Text>
    </ScrollView>
  );
}
