import { Aref_Ruqaa, Pinyon_Script } from "next/font/google";
import type { ReactNode } from "react";

const pinyon = Pinyon_Script({ variable: "--font-pinyon", subsets: ["latin"], weight: "400" });
const ruqaa = Aref_Ruqaa({ variable: "--font-ruqaa", subsets: ["arabic", "latin"], weight: ["400", "700"] });

/** Script for the names and Ruqaa calligraphy; Cormorant, Cinzel and Amiri come from the root layout. */
export function ArchFonts({ children }: { children: ReactNode }) {
  return <div className={`${pinyon.variable} ${ruqaa.variable}`}>{children}</div>;
}
