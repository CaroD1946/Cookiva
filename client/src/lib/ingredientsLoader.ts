import { rawIngredientsCatalog, type IngredientCategory } from './ingredientsData';
import {
  getCuratedRules,
  buildFamilyFallbackMeta,
  type SubstituteSuggestion,
} from './ingredientsSubstitutions';

export type { IngredientCategory, SubstituteSuggestion };

export interface IngredientProfile {
  slug: string;
  name: string;
  viName: string;
  category: IngredientCategory;
  family: string;
  image: string;
  summary: string;
  viSummary: string;
  storageTip: string;
  viStorageTip: string;
}

export const INGREDIENT_CATEGORIES: Array<'All' | IngredientCategory> = [
  'All',
  'Proteins',
  'Produce',
  'Spices & Herbs',
  'Dairy & Eggs',
  'Grains & Pasta',
  'Pantry & Sauces',
];

export const ingredientsCatalog: IngredientProfile[] = rawIngredientsCatalog.map(
  ([slug, name, viName, category, family, image, summary, viSummary, storageTip, viStorageTip]) => ({
    slug,
    name,
    viName,
    category,
    family,
    image,
    summary,
    viSummary,
    storageTip,
    viStorageTip,
  }),
);

const BY_SLUG = new Map<string, IngredientProfile>(
  ingredientsCatalog.map((item) => [item.slug, item]),
);

export function getIngredientProfile(slug: string): IngredientProfile | undefined {
  return BY_SLUG.get(slug);
}

export function getIngredientLocalized(item: IngredientProfile, locale: string) {
  const isVi = locale === 'vi';
  return {
    ...item,
    displayName: isVi ? item.viName : item.name,
    altName: isVi ? item.name : item.viName,
    displaySummary: isVi ? item.viSummary : item.summary,
    displayTip: isVi ? item.viStorageTip : item.storageTip,
  };
}

/**
 * Combines curated substitution rules (with exact ratios & culinary notes)
 * and semantic same-family matches so every ingredient offers practical swaps.
 */
export function getSubstitutesForIngredient(item: IngredientProfile): SubstituteSuggestion[] {
  const results: SubstituteSuggestion[] = [];
  const seenSlugs = new Set<string>([item.slug]);
  const seenNames = new Set<string>([item.name.toLowerCase()]);

  // 1. Curated expert swap rules
  for (const rule of getCuratedRules(item.slug)) {
    const linked = rule.slug ? BY_SLUG.get(rule.slug) : undefined;
    if (linked) {
      if (seenSlugs.has(linked.slug)) continue;
      seenSlugs.add(linked.slug);
      seenNames.add(linked.name.toLowerCase());
    } else if (seenNames.has(rule.name.toLowerCase())) {
      continue;
    } else {
      seenNames.add(rule.name.toLowerCase());
    }

    results.push({
      slug: linked?.slug,
      name: linked?.name || rule.name,
      viName: linked?.viName || rule.viName,
      ratio: rule.ratio,
      viRatio: rule.viRatio,
      bestFor: rule.bestFor,
      viBestFor: rule.viBestFor,
      note: rule.note,
      viNote: rule.viNote,
      image: linked?.image,
      isDirectMatch: true,
    });
  }

  // 2. Semantic same-family similar ingredients from catalog
  const famMeta = buildFamilyFallbackMeta(item.family);
  const siblings = ingredientsCatalog.filter(
    (cand) =>
      cand.family === item.family &&
      !seenSlugs.has(cand.slug) &&
      !seenNames.has(cand.name.toLowerCase()),
  );

  for (const sib of siblings.slice(0, Math.max(4, 8 - results.length))) {
    if (results.length >= 8) break;
    seenSlugs.add(sib.slug);
    seenNames.add(sib.name.toLowerCase());
    results.push({
      slug: sib.slug,
      name: sib.name,
      viName: sib.viName,
      ratio: famMeta.defaultRatioEn,
      viRatio: famMeta.defaultRatioVi,
      bestFor: famMeta.labelEn,
      viBestFor: famMeta.labelVi,
      note: famMeta.noteEn,
      viNote: famMeta.noteVi,
      image: sib.image,
      isDirectMatch: false,
    });
  }

  return results;
}
