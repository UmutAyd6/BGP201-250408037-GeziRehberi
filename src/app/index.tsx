import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';
import { getStartupDestination } from '../services/auth';
import { palette } from '../components/authStyles';

export default function StartupRoute() {
  useEffect(() => {
    let active = true;
    getStartupDestination().then((destination) => {
      if (active) router.replace(destination as never);
    }).catch(() => { if (active) router.replace('/welcome'); });
    return () => { active = false; };
  }, []);
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.paper }}><ActivityIndicator color={palette.green} /></View>;
}
