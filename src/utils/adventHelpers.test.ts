import { describe, expect, it } from "vitest";

import { list } from "../lib/list";
import { analyzeReport, countSafeReports } from "./adventHelpers";

const bruteForceStrictSafe = (report: readonly number[]): boolean => {
  if (report.length < 2) return true;

  const isIncreasing = report.every((value, index) => {
    if (index === 0) return true;
    const diff = value - report[index - 1];
    return diff >= 1 && diff <= 3;
  });

  const isDecreasing = report.every((value, index) => {
    if (index === 0) return true;
    const diff = report[index - 1] - value;
    return diff >= 1 && diff <= 3;
  });

  return isIncreasing || isDecreasing;
};

const bruteForceDampenedSafe = (report: readonly number[]): boolean => {
  if (bruteForceStrictSafe(report)) return true;

  for (let removeIndex = 0; removeIndex < report.length; removeIndex++) {
    const candidate = report.filter((_, index) => index !== removeIndex);
    if (bruteForceStrictSafe(candidate)) return true;
  }

  return false;
};

const bruteForceCount = (reports: readonly (readonly number[])[]) => {
  return reports.reduce(
    (acc, report) => {
      const safe = bruteForceStrictSafe(report);
      const safeDampened = bruteForceDampenedSafe(report);
      return {
        safe: acc.safe + (safe ? 1 : 0),
        safeDampened: acc.safeDampened + (safeDampened ? 1 : 0),
      };
    },
    { safe: 0, safeDampened: 0 },
  );
};

describe("analyzeReport", () => {
  it("handles known table-driven scenarios", () => {
    const cases: Array<{
      report: number[];
      expected: { safe: boolean; safeDampened: boolean };
    }> = [
      { report: [], expected: { safe: true, safeDampened: true } },
      { report: [7], expected: { safe: true, safeDampened: true } },
      { report: [1, 2, 3, 6], expected: { safe: true, safeDampened: true } },
      { report: [9, 7, 6, 3], expected: { safe: true, safeDampened: true } },
      { report: [1, 2, 2, 3], expected: { safe: false, safeDampened: true } },
      { report: [1, 5, 6], expected: { safe: false, safeDampened: true } },
      { report: [1, 2, 7, 8, 9], expected: { safe: false, safeDampened: false } },
      { report: [8, 6, 4, 4, 1], expected: { safe: false, safeDampened: true } },
      { report: [1, 3, 2, 4, 5], expected: { safe: false, safeDampened: true } },
      { report: [1, 3, 2, 4, 3], expected: { safe: false, safeDampened: false } },
    ];

    for (const testCase of cases) {
      expect(analyzeReport(testCase.report)).toEqual(testCase.expected);
    }
  });

  it("matches brute-force logic for deterministic generated reports", () => {
    let seed = 123456789;
    const nextInt = () => {
      seed = (1664525 * seed + 1013904223) % 4294967296;
      return seed;
    };

    const generatedReports: number[][] = [];
    for (let i = 0; i < 300; i++) {
      const length = nextInt() % 8;
      const report: number[] = [];
      for (let j = 0; j < length; j++) {
        report.push((nextInt() % 21) - 10);
      }
      generatedReports.push(report);
    }

    for (const report of generatedReports) {
      expect(analyzeReport(report)).toEqual({
        safe: bruteForceStrictSafe(report),
        safeDampened: bruteForceDampenedSafe(report),
      });
    }
  });
});

describe("countSafeReports", () => {
  it("counts safe and dampened-safe reports for a handcrafted set", () => {
    const reports = [
      [1, 2, 3, 4],
      [7, 6, 4, 2, 1],
      [1, 2, 2, 3],
      [1, 2, 7, 8, 9],
      [9, 6, 3, 1],
    ] as const;

    expect(countSafeReports(reports)).toEqual({
      safe: 3,
      safeDampened: 4,
    });
  });

  it("matches brute-force totals for the full puzzle input list", () => {
    const expected = bruteForceCount(list);
    expect(countSafeReports(list)).toEqual(expected);
  });
});
