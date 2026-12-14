import { preload } from "react-dom";

/**
 * Call while rendering a brand page so the headline and body fonts start
 * downloading with the HTML instead of after the CSS. The other weights
 * load on demand.
 */
export function preloadBrandFonts(): void {
  for (const file of ["volkhov-700-latin.woff2", "poppins-500-latin.woff2"]) {
    preload(`/fonts/${file}`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
}
