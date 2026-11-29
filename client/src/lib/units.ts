export type UnitSystem = 'original' | 'metric' | 'imperial';

const WEIGHT_TO_GRAMS: Record<string, number> = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  kilogram: 1000,
  kilograms: 1000,
  oz: 28.3495,
  ounce: 28.3495,
  ounces: 28.3495,
  lb: 453.592,
  lbs: 453.592,
  pound: 453.592,
  pounds: 453.592,
};

const VOLUME_TO_ML: Record<string, number> = {
  ml: 1,
  milliliter: 1,
  milliliters: 1,
  l: 1000,
  liter: 1000,
  liters: 1000,
  'fl oz': 29.5735,
  'fl. oz': 29.5735,
  cup: 240,
  cups: 240,
  'chén': 240,
  tbsp: 15,
  tblsp: 15,
  tbs: 15,
  tablespoon: 15,
  tablespoons: 15,
  'muỗng canh': 15,
  tsp: 5,
  teaspoon: 5,
  teaspoons: 5,
  'muỗng cà phê': 5,
};

const CONVERTIBLE_METRIC_VOLUME = new Set(['cup', 'cups', 'chén', 'fl oz', 'fl. oz', 'ml', 'milliliter', 'milliliters', 'l', 'liter', 'liters']);
const CONVERTIBLE_IMPERIAL_VOLUME = new Set(['ml', 'milliliter', 'milliliters', 'l', 'liter', 'liters', 'fl oz', 'fl. oz', 'cup', 'cups', 'chén']);

function formatSmartNumber(value: number, step = 0.1): string {
  if (value <= 0) return '0';
  if (Math.abs(value - Math.round(value)) < 0.05) {
    return String(Math.round(value));
  }
  const decimals = step < 0.1 ? 2 : 1;
  return Number(value.toFixed(decimals)).toString();
}

function roundMetricWeight(grams: number): { amount: number; unit: string } {
  if (grams >= 1000) {
    const kg = Math.round((grams / 1000) * 20) / 20;
    return { amount: kg, unit: 'kg' };
  }
  if (grams >= 100) {
    return { amount: Math.round(grams / 5) * 5, unit: 'g' };
  }
  if (grams >= 10) {
    return { amount: Math.round(grams), unit: 'g' };
  }
  return { amount: Math.max(1, Number(grams.toFixed(1))), unit: 'g' };
}

function roundMetricVolume(ml: number): { amount: number; unit: string } {
  if (ml >= 1000) {
    const l = Math.round((ml / 1000) * 20) / 20;
    return { amount: l, unit: 'l' };
  }
  if (ml >= 50) {
    return { amount: Math.round(ml / 5) * 5, unit: 'ml' };
  }
  return { amount: Math.max(1, Math.round(ml)), unit: 'ml' };
}

function roundImperialWeight(grams: number): { amount: number; unit: string } {
  if (grams >= 453.592) {
    const lb = Math.round((grams / 453.592) * 10) / 10;
    return { amount: lb, unit: 'lb' };
  }
  const oz = Math.max(0.1, Math.round((grams / 28.3495) * 10) / 10);
  return { amount: oz, unit: 'oz' };
}

function roundImperialVolume(ml: number, locale: string): { amount: number; unit: string } {
  if (ml >= 120) {
    const cups = Math.round((ml / 240) * 4) / 4;
    const finalCups = Math.max(0.5, cups);
    return { amount: finalCups, unit: locale === 'vi' ? 'chén' : 'cup' };
  }
  if (ml >= 30) {
    const flOz = Math.round((ml / 29.5735) * 10) / 10;
    return { amount: flOz, unit: 'fl oz' };
  }
  if (ml >= 15) {
    const tbsp = Math.round((ml / 15) * 2) / 2;
    return { amount: tbsp, unit: locale === 'vi' ? 'muỗng canh' : 'tbsp' };
  }
  const tsp = Math.max(0.5, Math.round((ml / 5) * 2) / 2);
  return { amount: tsp, unit: locale === 'vi' ? 'muỗng cà phê' : 'tsp' };
}

export function formatIngredientQuantity(
  amount: number,
  rawUnit: string,
  scale: number,
  system: UnitSystem,
  locale: string,
): { formattedAmount: string; unit: string } {
  let effectiveAmount = amount * scale;
  let unit = (rawUnit || '').trim();

  // Normalize units that include an embedded multiplier like "0.5 tbsp" or "0,5 muỗng canh"
  const embedded = unit.match(/^(\d+(?:[.,]\d+)?)\s+(.+)$/);
  if (embedded) {
    const mult = parseFloat(embedded[1].replace(',', '.'));
    if (!Number.isNaN(mult) && mult > 0) {
      effectiveAmount *= mult;
      unit = embedded[2].trim();
    }
  }

  const key = unit.toLowerCase();

  if (system === 'original') {
    return {
      formattedAmount: formatSmartNumber(effectiveAmount),
      unit,
    };
  }

  if (key in WEIGHT_TO_GRAMS) {
    const grams = effectiveAmount * WEIGHT_TO_GRAMS[key];
    const converted = system === 'metric' ? roundMetricWeight(grams) : roundImperialWeight(grams);
    return {
      formattedAmount: formatSmartNumber(converted.amount, converted.unit === 'kg' ? 0.05 : 0.1),
      unit: converted.unit,
    };
  }

  if (
    key in VOLUME_TO_ML &&
    ((system === 'metric' && CONVERTIBLE_METRIC_VOLUME.has(key)) ||
      (system === 'imperial' && CONVERTIBLE_IMPERIAL_VOLUME.has(key)))
  ) {
    const ml = effectiveAmount * VOLUME_TO_ML[key];
    const converted =
      system === 'metric' ? roundMetricVolume(ml) : roundImperialVolume(ml, locale);
    return {
      formattedAmount: formatSmartNumber(converted.amount, 0.05),
      unit: converted.unit,
    };
  }

  return {
    formattedAmount: formatSmartNumber(effectiveAmount),
    unit,
  };
}
