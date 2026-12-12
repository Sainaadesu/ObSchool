import { expect, test } from "vitest";
import { cleanTitle } from "../src/clean-title.mjs";

test("surrounding spaces are removed", () => {
  expect(cleanTitle(" Ном унших ")).toBe("Ном унших");
});
test("internal spaces remain", () => {
  expect(cleanTitle("Ном  унших")).toBe("Ном  унших");
});
test("empty and whitespace titles are rejected", () => {
  for (const value of ["", "  ", "\t\n"]) {
    expect(() => cleanTitle(value)).toThrow(RangeError);
  }
});
test("values that are not strings are rejected", () => {
  for (const value of [null, undefined, 0, false, {}, []]) {
    expect(() => cleanTitle(value)).toThrow(TypeError);
  }
});
