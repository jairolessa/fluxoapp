import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import FormField, { NO_AUTOFILL } from '../../components/FormField';
import PrimaryButton from '../../components/PrimaryButton';
import Screen, { screenStyles as shared } from '../../components/Screen';
import { BudgetLimits, formatCurrency, parseAmountToCents } from '../../domain/finance';
import { colors, radii, spacing, typography } from '../../theme/tokens';
import { noticeStore } from '../../services/noticeStore';

type BudgetEditScreenProps = {
  limits: BudgetLimits;
  categories: readonly string[];
  configured: boolean;
  onBack: () => void;
  onSave: (limits: BudgetLimits) => Promise<void>;
};

const toDigits = (limits: BudgetLimits, categories: readonly string[]) =>
  Object.fromEntries(categories.map((category) => [category, String(limits[category] ?? 0)]));

export default function BudgetEditScreen({ limits, categories, configured, onBack, onSave }: BudgetEditScreenProps) {
  const [digits, setDigits] = useState<Record<string, string>>(() => toDigits(limits, categories));
  const [saving, setSaving] = useState(false);

  // Categorias sem valor ficam de fora: não têm limite.
  const draft = useMemo(
    () =>
      Object.fromEntries(
        categories.map((category) => [category, parseAmountToCents(digits[category] ?? '')] as const).filter(([, cents]) => cents > 0),
      ),
    [categories, digits],
  );
  const total = useMemo(() => Object.values(draft).reduce((sum, value) => sum + value, 0), [draft]);
  const invalid = Object.keys(draft).length === 0;
  const unchanged = configured && categories.every((category) => (draft[category] ?? 0) === (limits[category] ?? 0));

  const handleSave = async () => {
    if (invalid || saving) return;
    setSaving(true);
    try {
      await onSave(draft);
      onBack();
    } catch {
      noticeStore.show('Não foi possível salvar. Tente novamente em instantes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen onBack={onBack} scroll={false} title={configured ? 'Editar orçamento' : 'Definir orçamento'}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 16 : 0} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
          <Text style={shared.body}>Defina quanto você pretende gastar por mês. Deixe em branco as categorias sem limite (preencha pelo menos uma).</Text>

          <View style={styles.fields}>
        {categories.map((category) => {
          const cents = draft[category] ?? 0;
          return (
            <FormField
              {...NO_AUTOFILL}
              key={category}
              keyboardType="number-pad"
              label={`${category} (opcional)`}
              returnKeyType="done"
              onChangeText={(text) => setDigits((current) => ({ ...current, [category]: String(parseAmountToCents(text)) }))}
              placeholder="Sem limite"
              value={cents > 0 ? formatCurrency(cents) : ''}
            />
          );
        })}
          </View>

          <View accessible accessibilityLabel={`Total mensal: ${formatCurrency(total)}`} style={styles.total}>
        <Text style={styles.totalLabel}>Total mensal</Text>
        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
          </View>

          <PrimaryButton disabled={invalid || unchanged || saving} label={saving ? 'Salvando…' : 'Salvar orçamento'} onPress={handleSave} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingBottom: spacing.xl },
  fields: { gap: spacing.md, marginBottom: spacing.lg, marginTop: spacing.lg },
  total: { alignItems: 'center', backgroundColor: colors.rowSurface, borderRadius: radii.control, flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg, padding: spacing.md },
  totalLabel: { color: colors.mutedOnDark, fontSize: typography.size.body },
  totalValue: { color: colors.surface, fontSize: typography.size.title, fontWeight: typography.weight.extraBold },
});
