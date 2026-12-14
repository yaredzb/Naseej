import { test, expect } from "vitest";
import cases from "../../../../backend/tests/fixtures/weave/cases.json";
import { type Params, generate, colour } from "./weave";
test("matches Python", () => {
  for (const { params, matrix } of cases) {
    const p = generate(params as Params);
    expect(p).toEqual(params);
    expect(matrix.map((row, r) => row.map((_, c) => colour(p, r, c)))).toEqual(
      matrix,
    );
  }
});
