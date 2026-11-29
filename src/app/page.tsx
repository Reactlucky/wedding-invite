import type { Metadata } from "next";
import { ArchExperience } from "@/components/arch/ArchExperience";
import { ArchFonts } from "@/components/arch/ArchFonts";

export const metadata: Metadata = {
  title: "Mubbasira & Burhan · Nikaah",
  description: "With the blessings of Allah, you are invited to the Nikaah of Mubbasira and Burhan.",
};

export default function Home() {
  return (
    <ArchFonts>
      <ArchExperience />
    </ArchFonts>
  );
}
