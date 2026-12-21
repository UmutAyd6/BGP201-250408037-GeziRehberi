import { useRouter } from 'expo-router';
import ProvinceScreen from '../../../components/ProvinceScreen';
export default function GumushaneRoute() { const router = useRouter(); return <ProvinceScreen name="Gümüşhane" onBack={() => router.back()} />; }
