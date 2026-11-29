export type IngredientCategory =
  | 'Proteins'
  | 'Produce'
  | 'Spices & Herbs'
  | 'Dairy & Eggs'
  | 'Grains & Pasta'
  | 'Pantry & Sauces';

export type CompactIngredientTuple = [
  slug: string,
  name: string,
  viName: string,
  category: IngredientCategory,
  family: string,
  image: string,
  summary: string,
  viSummary: string,
  storageTip: string,
  viStorageTip: string,
];

export const rawIngredientsCatalog: CompactIngredientTuple[];
