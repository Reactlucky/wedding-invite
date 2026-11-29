import type { Metadata } from "next";
import { ArchExperience } from "@/components/arch/ArchExperience";
import { ArchFonts } from "@/components/arch/ArchFonts";

export const metadata: Metadata = {
  title: "Nikah Invitation",
  description: "With the blessings of Allah, you are invited to our Nikah.",
};

export default function ArchPage() {
  return (
    <ArchFonts>
      <ArchExperience />
    </ArchFonts>
  );
}
