"use client";

import { InvitationExperience } from "../shared/InvitationExperience";
import { ArchGate } from "./ArchGate";
import { ArchInvitation } from "./ArchInvitation";
import { ArchOpening } from "./ArchOpening";

export function ArchExperience() {
  return <InvitationExperience template="arch" Gate={ArchGate} Opening={ArchOpening} Invitation={ArchInvitation} />;
}
