import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { authStyles as s } from '../../components/authStyles';
import { getCurrentDeveloperEmail, logoutUser } from '../../lib/auth';

export default function DeveloperDashboard() {
  const [email, setEmail] = useState('');

  useEffect(() => {
    let active = true;
    getCurrentDeveloperEmail().then((currentEmail) => {
      if (!active) return;
      if (!currentEmail) router.replace('/developer/login');
      else setEmail(currentEmail);
    }).catch(() => { if (active) router.replace('/developer/login'); });
    return () => { active = false; };
  }, []);

  const logout = async () => {
    await logoutUser();
    router.replace('/login');
  };

  return (
    <View style={[s.page, { paddingTop: 36 }]}>
      <Text style={s.brand}>GEZİ REHBERİ · YÖNETİM</Text>
      <Text style={s.pageTitle}>Geliştirici paneli</Text>
      <Text style={s.pageSubtitle}>Bu hesap kullanıcı hesabından ayrı geliştirici yetkisiyle çalışıyor.</Text>
      <View style={s.profileCard}>
        <Text style={s.profileName}>Geliştirici hesabı</Text>
        <Text style={s.profileDetail}>{email || 'Hesap yükleniyor…'}</Text>
      </View>
      <Pressable style={s.secondary} onPress={() => void logout()}><Text style={s.secondaryText}>Geliştirici hesabından çıkış yap</Text></Pressable>
    </View>
  );
}
