import { Router } from 'express';
import { z } from 'zod';
import { env } from '../env';
import { aiLimiter } from '../middleware/rateLimit';
import { attachUser, requireAuth, csrfProtection } from '../middleware/auth';

const router = Router();

const suggestSchema = z.object({
  ingredients: z.string().trim().min(1).max(500),
  servings: z.coerce.number().int().min(1).max(12).default(2),
  time: z.string().default('30'),
  difficulty: z.string().default('All'),
  cuisine: z.string().default('Any'),
  diet: z.string().default('Any'),
  locale: z.enum(['vi', 'en']).default('vi'),
});

const CUISINE_IMAGES: Record<string, string[]> = {
  Vietnamese: [
    'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=900&q=80',
    'https://images.unsplash.com/photo-1503764654157-72d979d9af2f?w=900&q=80',
  ],
  Japanese: [
    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=900&q=80',
    'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=900&q=80',
  ],
  Italian: [
    'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=900&q=80',
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&q=80',
  ],
  American: [
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&q=80',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=80',
  ],
  Global: [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=80',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&q=80',
  ],
};

function pickFallbackImage(cuisine: string, idx: number): string {
  const pool = CUISINE_IMAGES[cuisine] || CUISINE_IMAGES.Global;
  return pool[idx % pool.length];
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'ai-recipe'
  );
}

async function callGeminiWithFallback(prompt: string): Promise<{ text: string; modelUsed: string }> {
  const apiKey = env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const candidateModels = Array.from(
    new Set([env.GEMINI_MODEL, 'gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-2.5-pro']),
  );

  let lastError = 'Unknown Gemini API error';

  for (const model of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (response.ok) {
      const json = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return { text, modelUsed: model };
      }
      lastError = `Empty response from ${model}`;
      continue;
    }

    const errText = await response.text().catch(() => '');
    lastError = `${model} HTTP ${response.status}: ${errText.slice(0, 200)}`;
    // Retry next fallback model on 503/429/404/500
    if (![404, 429, 500, 503].includes(response.status)) {
      break;
    }
  }

  throw new Error(lastError);
}

router.post('/suggest', attachUser, requireAuth, csrfProtection, aiLimiter, async (req, res, next) => {
  try {
    const parsed = suggestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: { message: 'Dữ liệu đầu vào không hợp lệ', details: parsed.error.flatten() },
      });
    }

    const { ingredients, servings, time, difficulty, cuisine, diet, locale } = parsed.data;
    const langInstruction =
      locale === 'vi'
        ? 'Write all recipe names, descriptions, ingredient names, units, step instructions, and "why" in natural Vietnamese.'
        : 'Write all recipe names, descriptions, ingredient names, units, step instructions, and "why" in natural English.';

    const prompt = `You are Cookiva, an expert culinary chef assistant.
User's available ingredients: "${ingredients}"
Constraints:
- Servings: ${servings}
- Max cooking time: ${time === 'Any' ? 'flexible' : `${time} minutes`}
- Difficulty: ${difficulty === 'All' ? 'any' : difficulty}
- Preferred cuisine: ${cuisine === 'Any' ? 'any' : cuisine}
- Diet preference: ${diet === 'Any' ? 'none' : diet}

${langInstruction}

Generate exactly 3 practical, delicious home-cooking recipes that maximize the user's available ingredients.
Return a strict JSON object matching this exact schema:
{
  "recipes": [
    {
      "name": "string",
      "description": "string (1-2 appetizing sentences)",
      "time": number (minutes, integer),
      "servings": ${servings},
      "difficulty": "Easy" | "Medium" | "Hard",
      "category": "Main" | "Quick" | "Breakfast" | "Drinks",
      "cuisine": "Vietnamese" | "Italian" | "Japanese" | "American" | "Global",
      "tags": ["string"],
      "why": "string (short explanation why this fits their ingredients)",
      "matchedIngredients": ["string"],
      "missingIngredients": ["string"],
      "matchPercentage": number (integer 0-100),
      "ingredients": [
        {
          "name": "string",
          "amount": number,
          "unit": "string",
          "category": "Produce" | "Meat & Seafood" | "Dairy & Eggs" | "Pantry" | "Herbs & Spices"
        }
      ],
      "steps": [
        {
          "instruction": "string (clear actionable cooking step)",
          "timerSeconds": number (optional, only if step has an explicit wait/cook time in seconds)
        }
      ]
    }
  ]
}`;

    const { text, modelUsed } = await callGeminiWithFallback(prompt);
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const data = JSON.parse(cleaned) as { recipes?: Array<Record<string, unknown>> };

    if (!Array.isArray(data.recipes) || data.recipes.length === 0) {
      throw new Error('Invalid JSON structure from Gemini');
    }

    const timestamp = Date.now();
    const normalized = data.recipes.slice(0, 3).map((r, idx) => {
      const name = String(r.name || `Chef Special #${idx + 1}`);
      const c = String(r.cuisine || 'Global');
      const ings = Array.isArray(r.ingredients) ? r.ingredients : [];
      const matched = Array.isArray(r.matchedIngredients) ? r.matchedIngredients.map(String) : [];
      const missing = Array.isArray(r.missingIngredients) ? r.missingIngredients.map(String) : [];
      const recipeImage = pickFallbackImage(c, idx);
      const rawSteps = Array.isArray(r.steps) ? (r.steps as Array<Record<string, unknown>>) : [];
      const steps = rawSteps.map((s) => ({
        instruction: String(s.instruction || ''),
        duration:
          typeof s.duration === 'number' && s.duration > 0
            ? Math.round(s.duration)
            : typeof s.timerSeconds === 'number' && s.timerSeconds > 0
              ? Math.max(1, Math.round(s.timerSeconds / 60))
              : 5,
        image: recipeImage,
        ...(s.tip ? { tip: String(s.tip) } : {}),
      }));
      const pct =
        typeof r.matchPercentage === 'number'
          ? Math.max(0, Math.min(100, Math.round(r.matchPercentage)))
          : ings.length > 0
            ? Math.round((matched.length / ings.length) * 100)
            : 80;

      return {
        slug: `ai-${slugify(name)}-${timestamp}-${idx}`,
        name,
        description: String(r.description || ''),
        image: recipeImage,
        time: typeof r.time === 'number' && r.time > 0 ? Math.round(r.time) : 25,
        servings,
        difficulty: ['Easy', 'Medium', 'Hard'].includes(String(r.difficulty))
          ? String(r.difficulty)
          : 'Easy',
        category: ['Main', 'Quick', 'Breakfast', 'Drinks'].includes(String(r.category))
          ? String(r.category)
          : 'Main',
        cuisine: [
          'Vietnamese',
          'Korean',
          'Japanese',
          'Chinese',
          'Thai',
          'Indian',
          'Italian',
          'French',
          'Mexican',
          'Mediterranean',
          'American',
          'Global',
        ].includes(c)
          ? c
          : 'Global',
        rating: 4.9,
        tags: Array.isArray(r.tags) ? r.tags.map(String) : ['ai-generated'],
        ingredients: ings,
        steps,
        matchedIngredients: matched,
        missingIngredients: missing,
        matchScore: matched.length,
        matchPercentage: pct,
        why: String(r.why || ''),
        isAiGenerated: true,
      };
    });

    return res.json({
      recipes: normalized,
      modelUsed,
      source: 'gemini',
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
