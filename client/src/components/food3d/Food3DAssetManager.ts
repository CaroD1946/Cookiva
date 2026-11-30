import type { Recipe, Ingredient } from '@/lib/data';
import {
  ingredientsCatalog,
  getIngredientLocalized,
  type IngredientProfile,
} from '@/lib/ingredientsLoader';

export interface Food3DManifestEntry {
  basePath: string;
  metadata: string;
  model: string;
  thumbnail: string;
}

export interface Food3DManifest {
  version: number;
  recipes: Record<string, Food3DManifestEntry>;
}

export interface Food3DObjectMetadata {
  objectName: string;
  ingredientId: string | null;
  isVessel?: boolean;
  matchKeywords?: string[];
  label?: { en: string; vi: string };
  role?: { en: string; vi: string };
  explodedPosition: [number, number, number];
  colorHex?: string;
  pinOffset?: [number, number, number];
}

export interface Food3DRecipeMetadata {
  recipeId: string;
  model: string;
  thumbnail?: string;
  rootNode?: string;
  source?: string;
  camera?: {
    position: [number, number, number];
    target: [number, number, number];
    minDistance?: number;
    maxDistance?: number;
  };
  objects: Food3DObjectMetadata[];
}

export interface ResolvedFoodObject {
  objectName: string;
  ingredientId: string | null;
  isVessel: boolean;
  title: string;
  shortLabel: string;
  amountLabel: string;
  description: string;
  storageTip?: string;
  ingredientSlug?: string;
  explodedPosition: [number, number, number];
  pinOffset: [number, number, number];
  colorHex: string;
}

let manifestPromise: Promise<Food3DManifest | null> | null = null;
const metadataCache = new Map<string, Food3DRecipeMetadata>();

function matchRecipeIngredient(
  meta: Food3DObjectMetadata,
  ingredients: Ingredient[],
): Ingredient | undefined {
  if (meta.isVessel) return undefined;
  const keywords = [
    ...(meta.matchKeywords ?? []),
    meta.objectName.replace(/_/g, ' '),
    meta.ingredientId?.replace(/-/g, ' ') ?? '',
  ]
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);

  // Match in keyword priority order (exact match first, then substring) so
  // specific terms like "beef brisket" beat generic fallbacks like "beef".
  for (const kw of keywords) {
    const exact = ingredients.find((ing) => ing.name.trim().toLowerCase() === kw);
    if (exact) return exact;
  }
  for (const kw of keywords) {
    const partial = ingredients.find((ing) => {
      const n = ing.name.trim().toLowerCase();
      return n.includes(kw) || kw.includes(n);
    });
    if (partial) return partial;
  }
  return undefined;
}

function matchCatalogProfile(
  meta: Food3DObjectMetadata,
  matchedIng?: Ingredient,
): IngredientProfile | undefined {
  if (meta.isVessel) return undefined;
  if (meta.ingredientId) {
    const bySlug = ingredientsCatalog.find((p) => p.slug === meta.ingredientId);
    if (bySlug) return bySlug;
  }
  const needles = [
    matchedIng?.name.toLowerCase(),
    ...(meta.matchKeywords ?? []).map((k) => k.toLowerCase()),
  ].filter(Boolean) as string[];

  return ingredientsCatalog.find((p) => {
    const en = p.name.toLowerCase();
    const vi = p.viName.toLowerCase();
    return needles.some((n) => en.includes(n) || n.includes(en) || vi.includes(n) || n.includes(vi));
  });
}

export const Food3DAssetManager = {
  async getManifest(): Promise<Food3DManifest | null> {
    if (!manifestPromise) {
      manifestPromise = fetch('/assets/3d/manifest.json')
        .then((res) => (res.ok ? (res.json() as Promise<Food3DManifest>) : null))
        .catch(() => null);
    }
    return manifestPromise;
  },

  async getEntry(slug: string): Promise<Food3DManifestEntry | null> {
    const manifest = await this.getManifest();
    return manifest?.recipes?.[slug] ?? null;
  },

  async loadMetadata(slug: string): Promise<{
    entry: Food3DManifestEntry;
    metadata: Food3DRecipeMetadata;
    modelUrl: string;
    thumbnailUrl: string;
  } | null> {
    const entry = await this.getEntry(slug);
    if (!entry) return null;

    let metadata = metadataCache.get(slug);
    if (!metadata) {
      const res = await fetch(`${entry.basePath}/${entry.metadata}`);
      if (!res.ok) throw new Error(`Failed to load 3D metadata (${res.status})`);
      metadata = (await res.json()) as Food3DRecipeMetadata;
      metadataCache.set(slug, metadata);
    }

    return {
      entry,
      metadata,
      modelUrl: `${entry.basePath}/${metadata.model || entry.model}`,
      thumbnailUrl: `${entry.basePath}/${metadata.thumbnail || entry.thumbnail}`,
    };
  },

  resolveObjects(
    metadata: Food3DRecipeMetadata,
    recipe: Recipe,
    locale: string,
  ): ResolvedFoodObject[] {
    const isVi = locale === 'vi';
    return metadata.objects.map((objMeta) => {
      const matchedIng = matchRecipeIngredient(objMeta, recipe.ingredients);
      const profile = matchCatalogProfile(objMeta, matchedIng);
      const locProfile = profile ? getIngredientLocalized(profile, locale) : undefined;

      const title = objMeta.isVessel
        ? (isVi ? objMeta.label?.vi : objMeta.label?.en) || objMeta.objectName
        : matchedIng?.name || locProfile?.displayName || objMeta.objectName.replace(/_/g, ' ');

      const shortLabel = title.length > 16 ? `${title.slice(0, 15)}…` : title;
      const amountLabel = matchedIng
        ? `${matchedIng.amount} ${matchedIng.unit}`
        : objMeta.isVessel
          ? isVi
            ? 'Vật chứa'
            : 'Vessel'
          : isVi
            ? 'Thành phần món'
            : 'Dish component';

      const description = objMeta.isVessel
        ? (isVi ? objMeta.role?.vi : objMeta.role?.en) || ''
        : locProfile?.displaySummary ||
          (isVi
            ? `Thành phần chính trong món ${recipe.name}.`
            : `Core ingredient in ${recipe.name}.`);

      return {
        objectName: objMeta.objectName,
        ingredientId: objMeta.ingredientId,
        isVessel: Boolean(objMeta.isVessel),
        title,
        shortLabel,
        amountLabel,
        description,
        storageTip: locProfile?.displayTip,
        ingredientSlug: profile?.slug,
        explodedPosition: objMeta.explodedPosition,
        pinOffset: objMeta.pinOffset ?? [0, 0.18, 0],
        colorHex: objMeta.colorHex ?? '#D94F35',
      };
    });
  },
};
