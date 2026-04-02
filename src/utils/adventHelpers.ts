type Direction = 1 | -1;
type ReportAnalysis = { safe: boolean; safeDampened: boolean };

/** Returns true if moving prev → curr is a valid step (1–3 units in dir) */
const isValidStep = (prev: number, curr: number, dir: Direction) =>
  (curr - prev) * dir >= 1 && (curr - prev) * dir <= 3;

/**
 * Analyze a single report:
 * - strict safe = sequence always valid
 * - dampened safe = allows one “removal” to fix a bad step
 */
export const analyzeReport = (report: readonly number[]): ReportAnalysis => {
  if (report.length < 2) return { safe: true, safeDampened: true };

  let safeIncr = true,
    safeDecr = true;
  const dampened = [
    { valid: true, usedRemoval: false, prev: 0, prevPrev: -1 },
    { valid: true, usedRemoval: false, prev: 0, prevPrev: -1 },
  ];

  for (let i = 1; i < report.length; i++) {
    if (safeIncr && !isValidStep(report[i - 1], report[i], 1)) safeIncr = false;
    if (safeDecr && !isValidStep(report[i - 1], report[i], -1))
      safeDecr = false;

    for (let d = 0; d < 2; d++) {
      if (!dampened[d].valid) continue;
      const dir: Direction = d === 0 ? 1 : -1;
      const s = dampened[d];

      if (isValidStep(report[s.prev], report[i], dir)) {
        s.prevPrev = s.prev;
        s.prev = i;
        continue;
      }

      if (s.usedRemoval) {
        s.valid = false;
        continue;
      }
      s.usedRemoval = true;

      const canPrev =
        s.prevPrev === -1 || isValidStep(report[s.prevPrev], report[i], dir);
      const canCurr =
        i === report.length - 1 ||
        isValidStep(report[s.prev], report[i + 1], dir);
      if (!canPrev && !canCurr) {
        s.valid = false;
        continue;
      }

      if (canPrev && canCurr && i < report.length - 1) {
        const keepPrevWorks = isValidStep(report[i], report[i + 1], dir);
        const keepCurrWorks = isValidStep(report[s.prev], report[i + 1], dir);
        if (keepCurrWorks && !keepPrevWorks) continue;
      }

      if (canPrev) s.prev = i;
    }

    if (!safeIncr && !safeDecr && !dampened[0].valid && !dampened[1].valid)
      break;
  }

  return {
    safe: safeIncr || safeDecr,
    safeDampened: dampened[0].valid || dampened[1].valid,
  };
};

/** Count totals of safe and dampened-safe reports */
export const countSafeReports = (reports: readonly (readonly number[])[]) =>
  reports.reduce(
    (acc, r) => {
      const { safe, safeDampened } = analyzeReport(r);
      safe && acc.safe++;
      safeDampened && acc.safeDampened++;
      return acc;
    },
    { safe: 0, safeDampened: 0 },
  );
