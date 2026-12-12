import { isHighTip } from "./high-tip";

describe("isHighTip", () => {
  it("does not flag a tip of 30", () => {
    expect(isHighTip("30")).toBe(false);
  });

  it("flags a tip of 31", () => {
    expect(isHighTip("31")).toBe(true);
  });

  it("treats an empty tip as 0", () => {
    expect(isHighTip("")).toBe(false);
  });
});
