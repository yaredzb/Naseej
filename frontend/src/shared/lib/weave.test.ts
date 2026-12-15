import { test, expect } from "vitest";
import cases from "../../../../backend/tests/fixtures/weave/cases.json";
import yarns from "../../../../backend/tests/fixtures/weave/yarns.json";
import { type Params, generate, colour, families, yarn } from "./weave";
test("matches Python", () => {
  for (const { params, matrix } of cases) {
    const p = generate(params as Params);
    expect(p).toEqual(params);
    expect(matrix.map((row, r) => row.map((_, c) => colour(p, r, c)))).toEqual(
      matrix,
    );
  }
});
test("yarns match Python and every yarn has a family", () => {
  expect(yarn).toEqual(yarns);
  expect(families.flatMap((f) => f.yarns).sort()).toEqual(
    Object.keys(yarn).sort(),
  );
});
