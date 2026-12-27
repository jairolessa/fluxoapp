import { useRouter } from 'expo-router';
import { useSession } from '../src/context/SessionContext';
import { useCategories } from '../src/hooks/useCategories';
import CategoriesScreen from '../src/screens/categories/CategoriesScreen';
import { categoryStore } from '../src/services/categoryStore';

export default function CategoriesRoute() {
  const router = useRouter();
  const { user } = useSession();
  const { items, maxPerType, ready, loadError } = useCategories();

  return (
    <CategoriesScreen
      items={items}
      loadError={loadError}
      maxPerType={maxPerType}
      onAdd={categoryStore.add}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/perfil'))}
      onRemove={categoryStore.remove}
      onRename={categoryStore.rename}
      onRetry={() => user && void categoryStore.load(user.id)}
      ready={ready}
    />
  );
}
