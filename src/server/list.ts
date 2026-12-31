import "server-only";
import type { Collection, Document } from "mongodb";

/** An item as stored: `_id` instead of `id`, plus its position in the list. */
export interface ListDoc {
  _id: string;
  order: number;
  updatedAt: Date;
  [field: string]: unknown;
}

const HIDDEN = { order: 0, updatedAt: 0 } as const;

const toItem = <T>({ _id, ...fields }: ListDoc) => ({ id: _id, ...fields }) as unknown as T;

export type List<T extends { id: string }> = ReturnType<typeof createList<T>>;

/** Storage for a collection of items that are shown in the order they were added. */
export function createList<T extends { id: string }>(collection: () => Collection<ListDoc>) {
  return {
    docs: () => collection().find().sort({ order: 1 }).toArray(),

    async all() {
      const docs = await collection().find().project<ListDoc>(HIDDEN).sort({ order: 1 }).toArray();
      return docs.map((doc) => toItem<T>(doc));
    },

    async create({ id, ...fields }: T) {
      const now = new Date();
      await collection().insertOne({ ...fields, _id: id, order: now.getTime(), updatedAt: now });
    },

    /** Returns false when the item no longer exists, or no longer has the `expected` values. */
    async update({ id, ...fields }: T, expected: Partial<T> = {}) {
      const result = await collection().updateOne(
        { ...(expected as object), _id: id },
        { $set: { ...fields, updatedAt: new Date() } },
      );
      return result.matchedCount === 1;
    },

    /** Runs an update pipeline on one item. Returns the new version, or null when it is gone. */
    async change(id: string, pipeline: Document[]) {
      const doc = await collection().findOneAndUpdate({ _id: id }, pipeline, {
        returnDocument: "after",
        projection: HIDDEN,
      });
      return doc && toItem<T>(doc);
    },

    exists: async (id: string) => (await collection().findOne({ _id: id })) !== null,

    async remove(id: string) {
      await collection().deleteOne({ _id: id });
    },

    /** Safe to run twice at the same time: existing items are left as they are. */
    async seed(items: T[]) {
      await collection().bulkWrite(
        items.map(({ id, ...fields }, order) => ({
          updateOne: {
            filter: { _id: id },
            update: { $setOnInsert: { ...fields, order, updatedAt: new Date() } },
            upsert: true,
          },
        })),
        { ordered: false },
      );
    },

    /** Writes `items`, then removes those of the `old` documents that are not among them. */
    async replace(items: T[], old: ListDoc[]) {
      if (items.length) {
        await collection().bulkWrite(
          items.map(({ id, ...fields }, order) => ({
            replaceOne: {
              filter: { _id: id },
              replacement: { ...fields, order, updatedAt: new Date() },
              upsert: true,
            },
          })),
          { ordered: false },
        );
      }
      const keep = new Set(items.map((item) => item.id));
      await collection().deleteMany({
        _id: { $in: old.map((doc) => doc._id).filter((id) => !keep.has(id)) },
      });
    },
  };
}
