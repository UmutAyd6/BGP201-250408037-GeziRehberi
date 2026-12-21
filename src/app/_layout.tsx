import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="index" />
    <Stack.Screen name="welcome" />
    <Stack.Screen name="register" />
    <Stack.Screen name="login" />
    <Stack.Screen name="(tabs)" />
    <Stack.Screen name="developer" />
  </Stack>;
}
