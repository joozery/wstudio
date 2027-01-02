import { CATEGORIES, CATEGORY_KEYS, type CategoryConfig, type CategoryKey } from "@/data/calendar";
import { LABEL_COLORS, type CustomLabel } from "@/data/team";

export interface Category extends CategoryConfig {
  id: string;
}

export const isBuiltInCategory = (id: string): id is CategoryKey =>
  (CATEGORY_KEYS as string[]).includes(id);

/**
 * The built-in categories, then those added by the team. A saved entry with the id of a
 * built-in one renames it; its color stays.
 */
export function getCategories(saved: CustomLabel[]): Category[] {
  const names = new Map(saved.map(({ id, name }) => [id, name]));
  return [
    ...CATEGORY_KEYS.map((id) => {
      const name = names.get(id);
      return { id, ...CATEGORIES[id], ...(name && { label: name, short: name }) };
    }),
    ...saved
      .filter(({ id }) => !isBuiltInCategory(id))
      .map(({ id, name, color }) => ({
        id,
        label: name,
        short: name,
        dot: LABEL_COLORS[color].dot,
        pill: LABEL_COLORS[color].soft,
        bar: LABEL_COLORS[color].bar,
      })),
  ];
}

/** Returns a lookup that falls back to the management category for an unknown id. */
export function categoryLookup(categories: Category[]) {
  const byId = new Map(categories.map((category) => [category.id, category]));
  return (id: string): Category =>
    byId.get(id) ?? { id: "management", ...CATEGORIES.management };
}
