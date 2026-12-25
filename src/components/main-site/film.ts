/**
 * Shared pieces of the agency's film language: the home page's film strip and
 * the portfolio's contact sheets draw their film from the same base and holes.
 */

/** Film base: the near-black of developed negative edges. */
export const FILM_BASE = "#0b0a09";

/** One sprocket hole every 28px, drawn once as a tile. */
export const SPROCKETS = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="9"><rect x="7" width="14" height="9" rx="2" fill="#f3ecdf" fill-opacity="0.13"/></svg>',
)}")`;
