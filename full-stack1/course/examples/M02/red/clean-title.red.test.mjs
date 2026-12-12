import { expect, test } from "vitest";
import { cleanTitle } from "./clean-title.mjs";

test("surrounding spaces are removed", () => {
  expect(cleanTitle(" Ном унших ")).toBe("Ном унших");
});
