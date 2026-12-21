import { useRouter } from 'expo-router';
import ProvinceScreen from '../../../components/ProvinceScreen';
export default function SamsunRoute() { const router = useRouter(); return <ProvinceScreen name="Samsun" onBack={() => router.back()} />; }
