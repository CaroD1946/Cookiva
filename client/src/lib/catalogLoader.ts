import type { Recipe } from './data';
import { rawCatalog, type CompactRecipeTuple } from './catalogData';

/**
 * Hydrates compact recipe tuples into full bilingual Recipe objects at runtime
 * so TypeScript checks remain fast while keeping step media URLs deduplicated.
 */
function hydrateTuple(t: CompactRecipeTuple): Recipe {
  const [
    slug,
    name,
    description,
    category,
    cuisine,
    difficulty,
    prepTime,
    cookTime,
    rating,
    servings,
    image,
    tags,
    nutritionTuple,
    chefTip,
    ingsTuple,
    stepsTuple,
    viTuple,
  ] = t;

  return {
    slug,
    name,
    description,
    category,
    cuisine,
    difficulty,
    prepTime,
    cookTime,
    time: prepTime + cookTime,
    rating,
    servings,
    image,
    tags,
    nutrition: {
      calories: nutritionTuple[0],
      protein: nutritionTuple[1],
      carbs: nutritionTuple[2],
      fat: nutritionTuple[3],
    },
    chefTip,
    ingredients: ingsTuple.map(([ingName, amount, unit]) => ({
      name: ingName,
      amount,
      unit,
    })),
    steps: stepsTuple.map(([instruction, duration]) => ({
      instruction,
      duration,
      image,
    })),
    vi: {
      name: viTuple[0],
      description: viTuple[1],
      chefTip: viTuple[2],
      ingredients: viTuple[3].map(([ingName, amount, unit]) => ({
        name: ingName,
        amount,
        unit,
      })),
      steps: viTuple[4].map(([instruction, duration]) => ({
        instruction,
        duration,
        image,
      })),
    },
  };
}

export const catalogRecipes: Recipe[] = rawCatalog.map(hydrateTuple);
