import { useRouter } from 'expo-router';
import { AnkaraMapScreen } from '../../App';

export default function AnkaraRoute() {
  const router = useRouter();
  return <AnkaraMapScreen onBack={() => router.back()} />;
}
