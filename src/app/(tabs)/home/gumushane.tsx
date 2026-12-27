import { useRouter, useLocalSearchParams } from 'expo-router';
import { CityMapScreen } from '../../../../App';
export default function GumushaneRoute() {
  const router = useRouter();
  const { place } = useLocalSearchParams<{ place?: string }>();
  return <CityMapScreen city="Gümüşhane" onBack={() => router.back()} initialPlaceId={place} />;
}
