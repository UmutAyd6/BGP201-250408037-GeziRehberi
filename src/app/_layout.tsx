import { Stack } from 'expo-router';
import { PlacesProvider } from '../context/PlacesContext';

export default function RootLayout() {
  return <PlacesProvider><Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="index" />
    <Stack.Screen name="welcome" />
    <Stack.Screen name="register" />
    <Stack.Screen name="login" />
    <Stack.Screen name="(tabs)" />
    <Stack.Screen name="developer" />
  </Stack></PlacesProvider>;
}
