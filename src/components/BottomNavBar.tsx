import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import TabGlyph from './TabGlyph';

type TabName = 'home' | 'suggestions' | 'search' | 'profile';

const destinations: Record<TabName, string> = {
  home: '/(tabs)/home',
  suggestions: '/(tabs)/suggestions',
  search: '/(tabs)/search',
  profile: '/(tabs)/profile',
};

export default function BottomNavBar({ selected }: { selected: TabName }) {
  const tabs: TabName[] = ['home', 'suggestions', 'search', 'profile'];
  return (
    <View style={styles.bar}>
      {tabs.map((tab) => (
        <Pressable
          key={tab}
          style={styles.button}
          onPress={() => router.replace(destinations[tab] as never)}
          accessibilityRole="button"
          accessibilityLabel={tab === 'home' ? 'Ana sayfa' : tab === 'suggestions' ? 'Öneriler' : tab === 'search' ? 'Ara' : 'Profil'}
        >
          <TabGlyph name={tab} color={selected === tab ? '#38543F' : '#98A099'} size={24} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 66,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E4E6E0',
    elevation: 10,
    zIndex: 20,
  },
  button: { width: 54, height: 54, alignItems: 'center', justifyContent: 'center' },
});
