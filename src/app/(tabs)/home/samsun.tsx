import { useRouter, useLocalSearchParams } from 'expo-router';
import { CityMapScreen } from '../../../../App';
export default function SamsunRoute() {
  const router = useRouter();
  const { place } = useLocalSearchParams<{ place?: string }>();
  return <CityMapScreen city="Samsun" onBack={() => router.back()} initialPlaceId={place} />;
}
