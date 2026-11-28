import { Navigate, useParams } from 'react-router-dom';
import { getRecipe, recipes } from '@/lib/data';
import { RecipeDetailView } from '@/components/RecipeDetailView';

export default function RecipeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const r = slug ? getRecipe(slug) : undefined;
  if (!r) return <Navigate to="/recipes" replace />;

  const relatedRecipes = recipes
    .filter(
      (other) =>
        other.slug !== r.slug &&
        (other.category === r.category || other.cuisine === r.cuisine),
    )
    .slice(0, 3);

  return (
    <main className="detail">
      <RecipeDetailView recipe={r} relatedRecipes={relatedRecipes} />
    </main>
  );
}
