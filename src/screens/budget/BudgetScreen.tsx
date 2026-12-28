import { ReactNode, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import Screen, { screenStyles as shared } from '../../components/Screen';
import { BUDGET_STATUS_LABEL, buildInsight, BudgetLimits, BudgetStatus, CategorySpending, formatCurrency, formatMonthYear, spendingByCategory, Transaction } from '../../domain/finance';
import { useCategories } from '../../hooks/useCategories';
import type { Category } from '../../services/categoryStore';
import { CategoryActions, CategoryEditor, EditLink, NewCategoryForm } from './categoryControls';
import { colors, radii, spacing, typography } from '../../theme/tokens';

const BAR_COLOR: Record<BudgetStatus, string> = {
  ok: colors.accent,
  warning: colors.warningOnDark,
  exceeded: colors.expenseOnDark,
};

type BudgetScreenProps = {
  transactions: Transaction[];
  limits: BudgetLimits;
  configured: boolean;
  categoryActions: CategoryActions;
  onRetryCategories: () => void;
  onBack?: () => void;
  onEdit: () => void;
};

function SpendingRow({ item, edit }: { item: CategorySpending; edit: ReactNode }) {
  const hasLimit = item.limitInCents > 0;
  const percent = hasLimit ? Math.round((item.spentInCents / item.limitInCents) * 100) : 0;
  const spent = formatCurrency(item.spentInCents);
  const amounts = hasLimit ? `${spent} / ${formatCurrency(item.limitInCents)}` : spent;
  const status = hasLimit ? `${percent}% · ${BUDGET_STATUS_LABEL[item.status]}` : 'Sem limite';

  return (
    <View style={styles.row}>
      <View accessible accessibilityLabel={`${item.category}: ${amounts}. ${status}`}>
        <View style={styles.rowTop}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.amounts}>{amounts}</Text>
        </View>
        {hasLimit ? (
          <View style={styles.track}>
            <View style={[styles.fill, { backgroundColor: BAR_COLOR[item.status], width: `${Math.min(percent, 100)}%` }]} />
          </View>
        ) : null}
      </View>
      <View style={styles.rowBottom}>
        <Text style={styles.status}>{status}</Text>
        {edit}
      </View>
    </View>
  );
}

export default function BudgetScreen({ transactions, limits, configured, categoryActions, onRetryCategories, onBack, onEdit }: BudgetScreenProps) {
  const { items, expense, maxPerType, ready, loadError } = useCategories();
  const [editingId, setEditingId] = useState<string | null>(null);
  const { spending, insight, month } = useMemo(() => {
    const now = Date.now();
    const byCategory = spendingByCategory(transactions, now, limits, expense);
    return { spending: byCategory, insight: buildInsight(byCategory), month: formatMonthYear(now) };
  }, [transactions, limits, expense]);

  const canManage = ready && !loadError;
  const incomeCategories = items.filter((item) => item.type === 'income');
  const editLink = (category: Category | undefined) =>
    canManage && category && !category.fixed ? <EditLink name={category.name} onPress={() => setEditingId(category.id)} /> : null;
  const editor = (category: Category) => (
    <CategoryEditor actions={categoryActions} category={category} key={category.id} onClose={() => setEditingId(null)} />
  );

  return (
    <Screen onBack={onBack} title="Orçamento">
      <Text style={shared.body}>{month}</Text>
      <PrimaryButton label={configured ? 'Editar limites' : 'Definir meus limites'} onPress={onEdit} style={styles.editButton} />
      {configured ? null : <Text style={styles.hint}>Estes são limites sugeridos. Defina os seus para acompanhar o mês com precisão.</Text>}
      <View style={styles.insight}>
        <Text style={styles.insightText}>{insight}</Text>
      </View>

      {loadError ? (
        <PrimaryButton label="Recarregar categorias" onPress={onRetryCategories} style={styles.editButton} variant="secondary" />
      ) : null}

      {spending.map((item) => {
        const category = items.find((entry) => entry.type === 'expense' && entry.name === item.category);
        return category && category.id === editingId ? (
          <View key={item.category} style={styles.row}>{editor(category)}</View>
        ) : (
          <SpendingRow edit={editLink(category)} item={item} key={item.category} />
        );
      })}

      {canManage ? (
        <>
          <NewCategoryForm actions={categoryActions} count={expense.length} max={maxPerType} type="expense" />

          <Text accessibilityRole="header" style={shared.sectionTitle}>Categorias de receita</Text>
          {incomeCategories.map((category) => (
            <View key={category.id} style={styles.row}>
              {category.id === editingId ? (
                editor(category)
              ) : (
                <View style={styles.rowBottom}>
                  <Text style={styles.category}>{category.name}</Text>
                  {editLink(category)}
                </View>
              )}
            </View>
          ))}
          <NewCategoryForm actions={categoryActions} count={incomeCategories.length} max={maxPerType} type="income" />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  editButton: { marginTop: spacing.md },
  hint: { color: colors.mutedOnDark, fontSize: typography.size.caption, lineHeight: typography.lineHeight.caption, marginTop: spacing.sm },
  insight: { backgroundColor: colors.rowSurface, borderLeftColor: colors.accent, borderLeftWidth: 4, borderRadius: radii.control, marginBottom: spacing.sm, marginTop: spacing.md, padding: spacing.md },
  insightText: { color: colors.surface, fontSize: typography.size.body, lineHeight: typography.lineHeight.body },
  row: { backgroundColor: colors.rowSurface, borderRadius: radii.control, marginTop: spacing.sm, padding: spacing.md },
  rowTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  category: { color: colors.surface, fontSize: typography.size.body, fontWeight: typography.weight.bold },
  amounts: { color: colors.mutedOnDark, fontSize: typography.size.caption },
  track: { backgroundColor: colors.track, borderRadius: radii.pill, height: 8, marginTop: spacing.sm, overflow: 'hidden' },
  fill: { borderRadius: radii.pill, height: 8 },
  status: { color: colors.mutedOnDark, fontSize: typography.size.caption },
  rowBottom: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
});
