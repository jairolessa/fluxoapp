import { useRouter } from 'expo-router';
import ForgotPasswordScreen from '../src/screens/forgot-password/ForgotPasswordScreen';

export default function ForgotPasswordRoute() {
  const router = useRouter();
  const goToLogin = () => router.replace('/');

  return (
    <ForgotPasswordScreen
      onBack={() => (router.canGoBack() ? router.back() : goToLogin())}
      onDone={goToLogin}
      onSubmit={async () => {
        throw new Error('A redefinição de senha por e-mail ainda não está disponível.');
      }}
    />
  );
}
