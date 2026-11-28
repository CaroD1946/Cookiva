/**
 * ASCII/URL-friendly slugs that keep Vietnamese words readable
 * ("Phở bò Hà Nội" → "pho-bo-ha-noi").
 */
export function slugify(input: string): string {
  const slug = input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

  return slug || 'muc';
}

/** Appends -2, -3 … until `exists` reports the slug is free. */
export async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>,
): Promise<string> {
  const root = slugify(base);
  let candidate = root;

  for (let i = 2; await exists(candidate); i += 1) {
    if (i > 500) throw new Error('Unable to allocate a unique slug');
    candidate = `${root}-${i}`;
  }

  return candidate;
}
