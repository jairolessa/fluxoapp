import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import FormField, { NO_AUTOFILL } from '../../components/FormField';
import PrimaryButton from '../../components/PrimaryButton';
import { TransactionType } from '../../domain/finance';
import { ApiError, NetworkError } from '../../services/apiClient';
import type { Category } from '../../services/categoryStore';
import { confirmAction } from '../../services/confirm';
import { noticeStore } from '../../services/noticeStore';
import { colors, minTouchTarget, spacing, typography } from '../../theme/tokens';

const MAX_NAME_LENGTH = 30;

export type CategoryActions = {
  add: (type: TransactionType, name: string) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

/** Executa uma alteração de categoria, avisando o resultado e bloqueando toques repetidos. */
function useCategoryRequest() {
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>, success: string): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    try {
      await action();
      noticeStore.show(success);
      return true;
    } catch (error) {
      const known = error instanceof ApiError || error instanceof NetworkError;
      noticeStore.show(known ? error.message : 'Não foi possível concluir. Tente novamente.', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}

export function EditLink({ name, onPress }: { name: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={`Editar categoria ${name}`} accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Text style={styles.linkText}>Editar</Text>
    </Pressable>
  );
}

export function CategoryEditor({ category, actions, onClose }: { category: Category; actions: CategoryActions; onClose: () => void }) {
  const [name, setName] = useState(category.name);
  const { busy, run } = useCategoryRequest();
  const trimmed = name.trim();

  const save = async () => {
    if (!trimmed) return;
    if (trimmed === category.name || (await run(() => actions.rename(category.id, trimmed), 'Categoria renomeada.'))) onClose();
  };

  const remove = async () => {
    const confirmed = await confirmAction(
      `Excluir “${category.name}”?`,
      'As movimentações dela passam para “Outros” e o limite de orçamento é removido.',
      'Excluir',
    );
    if (confirmed && (await run(() => actions.remove(category.id), 'Categoria excluída.'))) onClose();
  };

  return (
    <View style={styles.stack}>
      <FormField {...NO_AUTOFILL} autoFocus label={`Nome da categoria ${category.name}`} maxLength={MAX_NAME_LENGTH} onChangeText={setName} onSubmitEditing={save} value={name} />
      <PrimaryButton disabled={busy || !trimmed} label="Salvar nome" onPress={save} />
      <View style={styles.row}>
        <PrimaryButton disabled={busy} label="Excluir" onPress={() => void remove()} style={styles.flex} variant="danger" />
        <PrimaryButton label="Cancelar" onPress={onClose} style={styles.flex} variant="secondary" />
      </View>
    </View>
  );
}

export function NewCategoryForm({ type, count, max, actions }: { type: TransactionType; count: number; max: number; actions: CategoryActions }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const { busy, run } = useCategoryRequest();
  const label = type === 'income' ? 'Nova categoria de receita' : 'Nova categoria de despesa';

  const close = () => {
    setName('');
    setOpen(false);
  };

  const add = async () => {
    if (name.trim() && (await run(() => actions.add(type, name.trim()), 'Categoria criada.'))) close();
  };

  if (count >= max) return <Text style={styles.hint}>Limite de {max} categorias atingido.</Text>;

  if (!open) return <PrimaryButton label={`+ ${label}`} onPress={() => setOpen(true)} style={styles.spaced} variant="secondary" />;

  return (
    <View style={[styles.stack, styles.spaced]}>
      <FormField {...NO_AUTOFILL} autoFocus label={label} maxLength={MAX_NAME_LENGTH} onChangeText={setName} onSubmitEditing={add} placeholder="Ex.: Educação" value={name} />
      <View style={styles.row}>
        <PrimaryButton disabled={busy || !name.trim()} label="Adicionar" onPress={add} style={styles.flex} />
        <PrimaryButton label="Cancelar" onPress={close} style={styles.flex} variant="secondary" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  spaced: { marginTop: spacing.md },
  hint: { color: colors.mutedOnDark, fontSize: typography.size.caption, marginTop: spacing.md },
  link: { alignItems: 'flex-end', justifyContent: 'center', minHeight: minTouchTarget, minWidth: minTouchTarget },
  linkText: { color: colors.accent, fontSize: typography.size.caption, fontWeight: typography.weight.bold },
});
