import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Chip from '../../components/Chip';
import FormField, { NO_AUTOFILL } from '../../components/FormField';
import PrimaryButton from '../../components/PrimaryButton';
import Screen, { screenStyles as shared } from '../../components/Screen';
import { TransactionType } from '../../domain/finance';
import { ApiError, NetworkError } from '../../services/apiClient';
import type { Category } from '../../services/categoryStore';
import { confirmAction } from '../../services/confirm';
import { noticeStore } from '../../services/noticeStore';
import { colors, radii, spacing, typography } from '../../theme/tokens';

const MAX_NAME_LENGTH = 30;

type CategoriesScreenProps = {
  items: Category[];
  maxPerType: number;
  ready: boolean;
  loadError: boolean;
  onBack: () => void;
  onRetry: () => void;
  onAdd: (type: TransactionType, name: string) => Promise<void>;
  onRename: (id: string, name: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
};

export default function CategoriesScreen({ items, maxPerType, ready, loadError, onBack, onRetry, onAdd, onRename, onRemove }: CategoriesScreenProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const visible = items.filter((item) => item.type === type);
  const full = visible.length >= maxPerType;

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

  const add = async () => {
    if (await run(() => onAdd(type, newName.trim()), 'Categoria criada.')) setNewName('');
  };

  const saveName = async () => {
    if (!editing) return;
    if (await run(() => onRename(editing.id, editing.name.trim()), 'Categoria renomeada.')) setEditing(null);
  };

  const remove = async (category: Category) => {
    const confirmed = await confirmAction(
      `Excluir “${category.name}”?`,
      'As movimentações dela passam para “Outros” e o limite de orçamento é removido.',
      'Excluir',
    );
    if (confirmed) await run(() => onRemove(category.id), 'Categoria excluída.');
  };

  const selectType = (next: TransactionType) => {
    setType(next);
    setEditing(null);
    setNewName('');
  };

  return (
    <Screen onBack={onBack} title="Categorias">
      <View accessibilityRole="radiogroup" style={styles.row}>
        <Chip label="Despesas" onPress={() => selectType('expense')} selected={type === 'expense'} />
        <Chip label="Receitas" onPress={() => selectType('income')} selected={type === 'income'} />
      </View>

      {!ready ? (
        <ActivityIndicator accessibilityLabel="Carregando categorias" color={colors.accent} style={styles.block} />
      ) : loadError ? (
        <View style={[shared.card, shared.stack, styles.block]}>
          <Text style={shared.value}>Não foi possível carregar suas categorias</Text>
          <PrimaryButton label="Tentar novamente" onPress={onRetry} />
        </View>
      ) : (
        <>
          <Text style={[shared.body, styles.block]}>{visible.length} de {maxPerType} categorias</Text>

          {visible.map((category) => (
            <View key={category.id} style={styles.item}>
              {editing?.id === category.id ? (
                <>
                  <FormField
                    {...NO_AUTOFILL}
                    autoFocus
                    label={`Novo nome para ${category.name}`}
                    maxLength={MAX_NAME_LENGTH}
                    onChangeText={(name) => setEditing({ id: category.id, name })}
                    onSubmitEditing={saveName}
                    value={editing.name}
                  />
                  <View style={styles.row}>
                    <PrimaryButton disabled={busy || !editing.name.trim()} label="Salvar" onPress={saveName} style={styles.flex} />
                    <PrimaryButton label="Cancelar" onPress={() => setEditing(null)} style={styles.flex} variant="secondary" />
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.name}>{category.name}</Text>
                  {category.fixed ? (
                    <Text style={styles.hint}>Categoria fixa: recebe as movimentações das excluídas.</Text>
                  ) : (
                    <View style={styles.row}>
                      <PrimaryButton accessibilityHint={`Renomear ${category.name}`} disabled={busy} label="Renomear" onPress={() => setEditing({ id: category.id, name: category.name })} style={styles.flex} variant="secondary" />
                      <PrimaryButton accessibilityHint={`Excluir ${category.name}`} disabled={busy} label="Excluir" onPress={() => void remove(category)} style={styles.flex} variant="danger" />
                    </View>
                  )}
                </>
              )}
            </View>
          ))}

          <View style={styles.block}>
            {full ? (
              <Text style={shared.body}>Limite atingido. Exclua ou renomeie uma categoria.</Text>
            ) : (
              <View style={shared.stack}>
                <FormField {...NO_AUTOFILL} label="Nova categoria" maxLength={MAX_NAME_LENGTH} onChangeText={setNewName} onSubmitEditing={add} placeholder="Ex.: Educação" value={newName} />
                <PrimaryButton disabled={busy || !newName.trim()} label="Adicionar categoria" onPress={add} />
              </View>
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  block: { marginTop: spacing.md },
  item: { backgroundColor: colors.rowSurface, borderRadius: radii.control, gap: spacing.sm, marginTop: spacing.sm, padding: spacing.md },
  name: { color: colors.surface, fontSize: typography.size.body, fontWeight: typography.weight.bold },
  hint: { color: colors.mutedOnDark, fontSize: typography.size.caption },
});
