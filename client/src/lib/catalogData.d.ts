export type CompactIngTuple = [name: string, amount: number, unit: string];
export type CompactStepTuple = [instruction: string, duration: number];
export type CompactNutritionTuple = [
  calories: number,
  protein: string,
  carbs: string,
  fat: string,
];
export type CompactViTuple = [
  name: string,
  description: string,
  chefTip: string,
  ingredients: CompactIngTuple[],
  steps: CompactStepTuple[],
];

export type CompactRecipeTuple = [
  slug: string,
  name: string,
  description: string,
  category: string,
  cuisine: string,
  difficulty: 'Easy' | 'Medium' | 'Hard',
  prepTime: number,
  cookTime: number,
  rating: number,
  servings: number,
  image: string,
  tags: string[],
  nutrition: CompactNutritionTuple,
  chefTip: string,
  ingredients: CompactIngTuple[],
  steps: CompactStepTuple[],
  vi: CompactViTuple,
];

export const rawCatalog: CompactRecipeTuple[];
