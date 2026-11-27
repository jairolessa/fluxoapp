import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import FormField from '../../components/FormField';
import PrimaryButton from '../../components/PrimaryButton';
import Screen, { screenStyles as shared } from '../../components/Screen';
import { confirmAction } from '../../services/confirm';
import { noticeStore } from '../../services/noticeStore';
import { colors, spacing } from '../../theme/tokens';

type DeleteAccountScreenProps = {
  onBack: () => void;
  onDelete: (password: string) => Promise<void>;
};

export default function DeleteAccountScreen({ onBack, onDelete }: DeleteAccountScreenProps) {
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!password || deleting) return;
    const confirmed = await confirmAction(
      'Excluir conta definitivamente?',
      'Seu cadastro, suas movimentações e seu orçamento serão apagados e não poderão ser recuperados.',
      'Excluir tudo',
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await onDelete(password);
      noticeStore.show('Sua conta e seus dados foram excluídos.');
    } catch (error) {
      noticeStore.show(error instanceof Error ? error.message : 'Não foi possível excluir a conta. Tente novamente.', 'error');
      setDeleting(false);
    }
  };

  return (
    <Screen onBack={onBack} title="Excluir conta">
      <View style={[shared.card, shared.stack]}>
        <Text style={shared.value}>O que será apagado</Text>
        <Text style={styles.text}>Seu cadastro (nome, e-mail e senha), todas as suas movimentações, seus limites de orçamento e os dados guardados neste aparelho, como fotos de comprovantes.</Text>
        <Text style={styles.text}>Essa ação é definitiva e não pode ser desfeita.</Text>
      </View>
      <FormField
        autoComplete="current-password"
        label="Confirme sua senha"
        onChangeText={setPassword}
        placeholder="Sua senha atual"
        secureTextEntry
        value={password}
      />
      <PrimaryButton
        disabled={!password}
        label={deleting ? 'Excluindo…' : 'Excluir minha conta'}
        loading={deleting}
        onPress={() => void handleDelete()}
        style={styles.button}
        variant="danger"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  button: { marginTop: spacing.lg },
});
