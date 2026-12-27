import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { authStyles as s } from '../../components/authStyles';
import { getCurrentProfile, logoutUser } from '../../services/auth';
import type { UserProfile } from '../../types/user';

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  useEffect(() => { getCurrentProfile().then(setProfile).catch(() => setProfile(null)); }, []);
  const logout = async () => { try { await logoutUser(); router.replace('/login'); } catch { /* Keep the profile open if sign-out fails. */ } };
  return <View style={s.page}>
    <Text style={s.pageTitle}>Profil</Text><Text style={s.pageSubtitle}>Hesap bilgilerin</Text>
    <View style={s.profileCard}>
      <Text style={s.profileName}>{profile ? `${profile.firstName} ${profile.lastName}` : 'Profil bilgisi yükleniyor'}</Text>
      {!!profile && <><Text style={s.profileDetail}>{profile.email}</Text><Text style={s.profileDetail}>{profile.age} yaş · {profile.city}</Text></>}
    </View>
    <Pressable style={s.secondary} onPress={() => void logout()}><Text style={s.secondaryText}>Çıkış yap</Text></Pressable>
  </View>;
}
