import { Tiro_Devanagari_Hindi } from "next/font/google";

// Headlines mix Hindi and English, so the display face has to draw both.
// Put `tiro.variable` on a page's wrapper to enable the `font-display` utility.
export const tiro = Tiro_Devanagari_Hindi({
  weight: "400",
  subsets: ["latin", "devanagari"],
  variable: "--font-tiro",
  display: "swap",
});
