import { useRouter, useLocalSearchParams } from 'expo-router';
import { AnkaraMapScreen } from '../../../../App';
export default function AnkaraRoute() {
  const router = useRouter();
  const { place } = useLocalSearchParams<{ place?: string }>();
  return <AnkaraMapScreen onBack={() => router.back()} initialPlaceId={place} />;
}
