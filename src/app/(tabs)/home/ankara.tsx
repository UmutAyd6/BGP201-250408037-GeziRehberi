import { useRouter, useLocalSearchParams } from 'expo-router';
import { CityMapScreen } from '../../../../App';
export default function AnkaraRoute() {
  const router = useRouter();
  const { place } = useLocalSearchParams<{ place?: string }>();
  return <CityMapScreen city="Ankara" onBack={() => router.back()} initialPlaceId={place} />;
}
