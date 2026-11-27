import { useRouter } from 'expo-router';
import TermsScreen from '../src/screens/legal/TermsScreen';

export default function TermsRoute() {
  const router = useRouter();
  return <TermsScreen onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;
}
