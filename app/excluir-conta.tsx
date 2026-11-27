import { useRouter } from 'expo-router';
import { useSession } from '../src/context/SessionContext';
import DeleteAccountScreen from '../src/screens/delete-account/DeleteAccountScreen';

export default function DeleteAccountRoute() {
  const router = useRouter();
  const { deleteAccount } = useSession();

  return (
    <DeleteAccountScreen
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/perfil'))}
      onDelete={deleteAccount}
    />
  );
}
