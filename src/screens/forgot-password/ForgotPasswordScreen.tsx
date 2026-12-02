import { Formik } from 'formik';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import * as Yup from 'yup';
import FormField from '../../components/FormField';
import PrimaryButton from '../../components/PrimaryButton';
import Screen from '../../components/Screen';
import { noticeStore } from '../../services/noticeStore';
import { colors, spacing, typography } from '../../theme/tokens';

type EmailValues = { email: string };
type ResetValues = { code: string; password: string; confirmPassword: string };

const emailSchema = Yup.object({
  email: Yup.string().trim().email('Informe um e-mail válido.').required('O e-mail é obrigatório.'),
});

const resetSchema = Yup.object({
  code: Yup.string().trim().matches(/^\d{6}$/, 'O código tem 6 dígitos.').required('Informe o código recebido.'),
  password: Yup.string().min(8, 'A senha deve ter pelo menos 8 caracteres.').required('A senha é obrigatória.'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'As senhas devem ser iguais.').required('Confirme sua senha.'),
});

type ForgotPasswordScreenProps = {
  onBack: () => void;
  onRequestCode: (email: string) => Promise<void>;
  onReset: (email: string, code: string, newPassword: string) => Promise<void>;
  onDone: () => void;
};

export default function ForgotPasswordScreen({ onBack, onRequestCode, onReset, onDone }: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const requestCode = async (address: string): Promise<boolean> => {
    try {
      await onRequestCode(address);
      return true;
    } catch (error) {
      noticeStore.show(error instanceof Error ? error.message : 'Não foi possível enviar o código. Tente novamente.', 'error');
      return false;
    }
  };

  const handleEmail = async (values: EmailValues) => {
    const address = values.email.trim();
    if (await requestCode(address)) {
      noticeStore.show('Se o e-mail estiver cadastrado, enviamos um código de 6 dígitos.', 'info');
      setEmail(address);
    }
  };

  const handleResend = async () => {
    if (!email || resending) return;
    setResending(true);
    if (await requestCode(email)) noticeStore.show('Se o e-mail estiver cadastrado, enviamos um novo código.', 'info');
    setResending(false);
  };

  const handleReset = async (values: ResetValues) => {
    if (!email) return;
    try {
      await onReset(email, values.code, values.password);
      noticeStore.show('Senha redefinida. Use a nova senha para entrar.');
      onDone();
    } catch (error) {
      noticeStore.show(error instanceof Error ? error.message : 'Não foi possível redefinir. Tente novamente.', 'error');
    }
  };

  return (
    <Screen onBack={onBack} scroll={false} title="Redefinir senha">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        {email === null ? (
          <Formik initialValues={{ email: '' }} onSubmit={handleEmail} validateOnMount validationSchema={emailSchema}>
            {({ errors, handleBlur, handleChange, handleSubmit: submit, isSubmitting, isValid, touched, values }) => (
              <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <Text style={styles.intro}>Informe o e-mail da sua conta. Enviaremos um código de 6 dígitos, válido por 15 minutos.</Text>
                <FormField autoCapitalize="none" autoComplete="email" autoCorrect={false} error={errors.email} keyboardType="email-address" label="E-mail" onBlur={handleBlur('email')} onChangeText={handleChange('email')} onSubmitEditing={() => submit()} placeholder="voce@exemplo.com" returnKeyType="send" touched={touched.email} value={values.email} />
                <PrimaryButton disabled={!isValid} label={isSubmitting ? 'Enviando…' : 'Enviar código'} loading={isSubmitting} onPress={() => submit()} />
              </ScrollView>
            )}
          </Formik>
        ) : (
          <Formik initialValues={{ code: '', password: '', confirmPassword: '' }} onSubmit={handleReset} validateOnMount validationSchema={resetSchema}>
            {({ errors, handleBlur, handleChange, handleSubmit: submit, isSubmitting, isValid, touched, values }) => (
              <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <Text style={styles.intro}>Digite o código enviado para {email} e escolha uma nova senha.</Text>
                <FormField autoComplete="one-time-code" error={errors.code} keyboardType="number-pad" label="Código" maxLength={6} onBlur={handleBlur('code')} onChangeText={handleChange('code')} placeholder="000000" touched={touched.code} value={values.code} />
                <FormField autoComplete="off" textContentType="oneTimeCode" error={errors.password} label="Nova senha" onBlur={handleBlur('password')} onChangeText={handleChange('password')} placeholder="Mínimo de 8 caracteres" secureTextEntry touched={touched.password} value={values.password} />
                <FormField autoComplete="off" textContentType="oneTimeCode" error={errors.confirmPassword} label="Confirmar nova senha" onBlur={handleBlur('confirmPassword')} onChangeText={handleChange('confirmPassword')} onSubmitEditing={() => submit()} placeholder="Repita a nova senha" returnKeyType="done" secureTextEntry touched={touched.confirmPassword} value={values.confirmPassword} />
                <PrimaryButton disabled={!isValid} label={isSubmitting ? 'Redefinindo…' : 'Redefinir senha'} loading={isSubmitting} onPress={() => submit()} />
                <PrimaryButton label={resending ? 'Reenviando…' : 'Reenviar código'} loading={resending} onPress={handleResend} variant="secondary" />
                <PrimaryButton label="Usar outro e-mail" onPress={() => setEmail(null)} variant="secondary" />
              </ScrollView>
            )}
          </Formik>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  form: { gap: spacing.lg, paddingBottom: spacing.xl },
  intro: { color: colors.mutedOnDark, fontSize: typography.size.body, lineHeight: typography.lineHeight.body },
});
