import { useRouter } from 'expo-router';
import { useSession } from '../../src/context/SessionContext';
import { useBudget } from '../../src/hooks/useBudget';
import { useTransactions } from '../../src/hooks/useTransactions';
import BudgetScreen from '../../src/screens/budget/BudgetScreen';
import { categoryStore } from '../../src/services/categoryStore';

export default function BudgetRoute() {
  const router = useRouter();
  const { user } = useSession();
  const { transactions } = useTransactions();
  const { limits, configured } = useBudget();

  return (
    <BudgetScreen
      categoryActions={categoryStore}
      configured={configured}
      limits={limits}
      onEdit={() => router.push('/orcamento-editar')}
      onRetryCategories={() => user && void categoryStore.load(user.id)}
      transactions={transactions}
    />
  );
}
