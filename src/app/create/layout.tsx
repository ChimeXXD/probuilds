import type { ReactNode } from "react";
import { CreateTabs } from "@/components/create/CreateTabs";
import { CLUBS_ON } from "@/lib/drafts";

// Create (D-146, 3 Dec: Submit became Create) holds the builder, My builds and Club pages as tabs at the top; the tab
// bar stays mounted between them, so its pill slides from one to the other. Request a face went back to Faces.
export default function CreateLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <CreateTabs clubs={CLUBS_ON} />
      {children}
    </>
  );
}
