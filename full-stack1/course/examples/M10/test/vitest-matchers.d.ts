// Vitest 5 extends Matchers<R,T>; jest-dom's shipped augmentation targets older Assertion<T>.
import "vitest";
import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";
declare module "vitest" {
  interface Matchers<R, T> extends TestingLibraryMatchers<unknown, R> {}
}
