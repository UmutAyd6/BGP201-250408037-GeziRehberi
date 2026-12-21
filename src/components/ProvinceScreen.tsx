import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, Pressable } from 'react-native';
import BottomNavBar from './BottomNavBar';

type ProvinceScreenProps = {
  name: string;
  onBack: () => void;
};

export default function ProvinceScreen({ name, onBack }: ProvinceScreenProps) {
  return (
    <SafeAreaView style={styles.page}>
      <StatusBar style="dark" />
      <Pressable onPress={onBack} style={styles.backButton} accessibilityLabel="Haritaya dön">
        <Text style={styles.backArrow}>‹</Text>
        <Text style={styles.backLabel}>Haritaya dön</Text>
      </Pressable>
      <Text style={styles.title}>{name}</Text>
      <BottomNavBar selected="home" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 76,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingRight: 12,
  },
  backArrow: {
    color: '#29362C',
    fontSize: 31,
    marginTop: -3,
    marginRight: 7,
  },
  backLabel: {
    color: '#536153',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    color: '#273128',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 21,
  },
});
