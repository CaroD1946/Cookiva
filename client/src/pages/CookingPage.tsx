import { Navigate, useParams } from 'react-router-dom';
import { getRecipe } from '@/lib/data';
import { CookingMode } from '@/components/CookingMode';

export default function CookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const recipe = slug ? getRecipe(slug) : undefined;
  if (!recipe) return <Navigate to="/recipes" replace />;

  return <CookingMode recipe={recipe} />;
}
