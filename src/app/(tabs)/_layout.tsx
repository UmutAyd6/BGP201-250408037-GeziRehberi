import { Tabs } from 'expo-router';
import TabGlyph from '../../components/TabGlyph';
import { palette } from '../../components/authStyles';

export default function TabsLayout() {
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarShowLabel: false,
    tabBarActiveTintColor: palette.green,
    tabBarInactiveTintColor: '#98A099',
    tabBarStyle: { height: 62, paddingTop: 8, paddingBottom: 8, backgroundColor: '#FFFFFF', borderTopColor: '#E4E6E0', elevation: 8 },
  }}>
    <Tabs.Screen name="home" options={{ title: '', tabBarStyle: { display: 'none' }, tabBarIcon: ({ color, size }) => <TabGlyph name="home" color={String(color)} size={size} /> }} />
    <Tabs.Screen name="suggestions" options={{ title: '', tabBarIcon: ({ color, size }) => <TabGlyph name="suggestions" color={String(color)} size={size} /> }} />
    <Tabs.Screen name="search" options={{ title: '', tabBarIcon: ({ color, size }) => <TabGlyph name="search" color={String(color)} size={size} /> }} />
    <Tabs.Screen name="profile" options={{ title: '', tabBarIcon: ({ color, size }) => <TabGlyph name="profile" color={String(color)} size={size} /> }} />
  </Tabs>;
}
