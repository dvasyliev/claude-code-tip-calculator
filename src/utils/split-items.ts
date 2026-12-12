import type { ItemList } from "@/utils/validation";

// Cents owed per person; index 0 is Person 1. The first sharer of an item
// pays every extra cent, so the shares of an item add up to its price.
export function splitItems(items: ItemList, people: number): number[] {
  const owed = Array.from({ length: people }, () => 0);

  for (const item of items) {
    const cents = Math.round((parseFloat(item.price) || 0) * 100);
    // An item nobody shares is divided between everyone.
    const sharers =
      item.sharedBy.length === 0
        ? Array.from({ length: people }, (_, i) => i + 1)
        : [...item.sharedBy].sort((a, b) => a - b);
    const each = Math.floor(cents / sharers.length);
    const remainder = cents - each * sharers.length;

    sharers.forEach((person, i) => {
      owed[person - 1] += each + (i === 0 ? remainder : 0);
    });
  }

  return owed;
}

// Applies the tip percentage to each person's share, rounded to the cent.
export function withTip(shares: number[], tip: number): number[] {
  return shares.map((share) => Math.round((share * (100 + tip)) / 100));
}
