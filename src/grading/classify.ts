import type { Band, Student, Thresholds } from "../types";

/** Bands a student by overall score. Thresholds are a parameter, never a constant. */
export function classify(student: Student, thresholds: Thresholds): Band {
  if (student.overallScore >= thresholds.green) return "green";
  if (student.overallScore >= thresholds.amber) return "amber";
  return "red";
}
