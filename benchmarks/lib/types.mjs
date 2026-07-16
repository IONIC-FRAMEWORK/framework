/**
 * Benchmark result schema — stable for future cross-framework comparisons.
 */

/**
 * @typedef {object} BenchMetric
 * @property {string} name
 * @property {string} metric
 * @property {number} value
 * @property {string} unit
 * @property {number} [iterations]
 * @property {"ok"|"skipped"|"error"} status
 * @property {string} [detail]
 * @property {string} [hint]
 */

/**
 * @typedef {object} BenchReport
 * @property {"ionicfw"} suite
 * @property {string} timestamp
 * @property {string} node
 * @property {string} platform
 * @property {string} [cwd]
 * @property {BenchMetric[]} metrics
 */

export const SUITE = "ionicfw";
