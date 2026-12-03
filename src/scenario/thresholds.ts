import type { Thresholds } from "../types";

/**
 * Vendor-set, unexplained, and never justified anywhere in the UI — which is
 * the point. These are the only threshold concept in the product.
 *
 * This is a default, not a constant: stage 2's threshold step re-renders the
 * same ClassTable with mutated values, so nothing downstream may hardcode 75
 * or 60.
 */
export const defaultThresholds: Thresholds = {
  green: 75,
  amber: 60,
};
