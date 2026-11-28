import { recipes, Recipe } from '@/lib/data';
import { AI_RECIPES_KEY, readJson, writeJson } from '@/lib/storage';

export type AIRecipeRequest = {
  ingredientsText: string;
  servings: number;
  time: string;
  difficulty: string;
  cuisine: string;
  diet: string;
  locale: 'vi' | 'en';
};

export type ScoredRecipe = Recipe & {
  matchedIngredients: string[];
  missingIngredients: string[];
  matchScore: number;
  matchPercentage: number;
  why?: string;
};

export type AISuggestResponse = {
  recipes: ScoredRecipe[];
  modelUsed: string;
  source: 'gemini' | 'local-fallback';
  fallbackReason?: string;
};

function runLocalFallback(input: AIRecipeRequest): ScoredRecipe[] {
  const words = input.ingredientsText
    .toLowerCase()
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

  return recipes
    .map((recipe) => {
      const matched: string[] = [];
      const missing: string[] = [];

      recipe.ingredients.forEach((ing) => {
        const isMatch = words.some((w) => ing.name.toLowerCase().includes(w));
        if (isMatch) {
          matched.push(ing.name);
        } else {
          missing.push(ing.name);
        }
      });

      const matchPercentage = Math.round((matched.length / recipe.ingredients.length) * 100);
      return {
        ...recipe,
        matchedIngredients: matched,
        missingIngredients: missing,
        matchScore: matched.length,
        matchPercentage,
      };
    })
    .filter((r) => {
      if (input.cuisine !== 'Any' && r.cuisine !== input.cuisine) return false;
      if (input.difficulty !== 'All' && r.difficulty !== input.difficulty) return false;
      if (input.time !== 'Any' && r.time > Number(input.time)) return false;
      if (input.diet === 'Vegetarian' && !r.tags.includes('vegetarian')) return false;
      if (input.diet === 'High Protein' && !r.tags.includes('high-protein')) return false;
      return true;
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);
}

export async function generateRecipeIdeas(input: AIRecipeRequest): Promise<AISuggestResponse> {
  try {
    const res = await fetch('/api/ai/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ingredients: input.ingredientsText,
        servings: input.servings,
        time: input.time,
        difficulty: input.difficulty,
        cuisine: input.cuisine,
        diet: input.diet,
        locale: input.locale,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      recipes: ScoredRecipe[];
      modelUsed: string;
      source: 'gemini';
    };

    // Persist generated recipes so View Recipe & Cooking Mode work seamlessly
    const existing = readJson<Recipe[]>(AI_RECIPES_KEY, []);
    const merged = [...data.recipes, ...existing].slice(0, 30);
    writeJson(AI_RECIPES_KEY, merged);

    return {
      recipes: data.recipes,
      modelUsed: data.modelUsed,
      source: 'gemini',
    };
  } catch (err) {
    return {
      recipes: runLocalFallback(input),
      modelUsed: 'local-matcher',
      source: 'local-fallback',
      fallbackReason: err instanceof Error ? err.message : 'API unavailable',
    };
  }
}
