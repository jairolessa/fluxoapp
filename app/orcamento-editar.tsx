import { useRouter } from 'expo-router';
import { useBudget } from '../src/hooks/useBudget';
import { useCategories } from '../src/hooks/useCategories';
import BudgetEditScreen from '../src/screens/budget/BudgetEditScreen';
import { noticeStore } from '../src/services/noticeStore';
import { budgetStore } from '../src/services/budgetStore';

export default function BudgetEditRoute() {
  const router = useRouter();
  const { limits, configured, ready } = useBudget();

  const categories = useCategories();

  if (!ready || !categories.ready) return null;

  return (
    <BudgetEditScreen
      categories={categories.expense}
      configured={configured}
      limits={limits}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/orcamento'))}
      onSave={async (next) => {
        await budgetStore.save(next);
        noticeStore.show('Orçamento atualizado.');
      }}
    />
  );
}
