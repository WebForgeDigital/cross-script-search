import { describe, expect, it } from "vitest";

describe("research environment", () => {
  it("supports Unicode normalization", () => {
    expect("Co\u0301rdoba".normalize("NFC")).toBe("Córdoba");
  });

  it("supports Unicode script detection", () => {
    expect(/\p{Script=Armenian}/u.test("Երևան")).toBe(true);
    expect(/\p{Script=Cyrillic}/u.test("Москва")).toBe(true);
    expect(/\p{Script=Latin}/u.test("Yerevan")).toBe(true);
  });
});
