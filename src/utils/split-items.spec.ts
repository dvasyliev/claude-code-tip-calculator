import { splitItems, withTip } from "@/utils/split-items";

describe("splitItems", () => {
  it("divides 10.00 between three people as 3.34, 3.33, 3.33", () => {
    expect(
      splitItems([{ name: "", price: "10.00", sharedBy: [1, 2, 3] }], 3),
    ).toEqual([334, 333, 333]);
  });

  it("gives the extra cent to the first person", () => {
    expect(
      splitItems([{ name: "", price: "0.05", sharedBy: [1, 2] }], 2),
    ).toEqual([3, 2]);
  });

  it("gives an item for one person to that person", () => {
    expect(
      splitItems([{ name: "", price: "20.00", sharedBy: [2] }], 2),
    ).toEqual([0, 2000]);
  });

  it("adds up the shares of several items", () => {
    expect(
      splitItems(
        [
          { name: "", price: "10.00", sharedBy: [1, 2] },
          { name: "", price: "4.00", sharedBy: [2] },
        ],
        2,
      ),
    ).toEqual([500, 900]);
  });

  it('counts an empty or "." price as zero', () => {
    expect(
      splitItems(
        [
          { name: "", price: "", sharedBy: [1, 2] },
          { name: "", price: ".", sharedBy: [1, 2] },
        ],
        2,
      ),
    ).toEqual([0, 0]);
  });

  it("adds up exactly for a very large price", () => {
    expect(
      splitItems([{ name: "", price: "100000.00", sharedBy: [1, 2, 3] }], 3),
    ).toEqual([3333334, 3333333, 3333333]);
  });

  it("divides an item nobody shares between everyone", () => {
    expect(splitItems([{ name: "", price: "10.00", sharedBy: [] }], 3)).toEqual(
      [334, 333, 333],
    );
  });

  it("returns zeros for an empty list", () => {
    expect(splitItems([], 3)).toEqual([0, 0, 0]);
  });
});

describe("withTip", () => {
  it("applies the tip to each person's share", () => {
    expect(withTip([2000, 1000], 10)).toEqual([2200, 1100]);
  });

  it("leaves shares alone at tip 0", () => {
    expect(withTip([2000, 1000], 0)).toEqual([2000, 1000]);
  });
});
