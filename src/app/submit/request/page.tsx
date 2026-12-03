import { redirect } from "next/navigation";

// Request a face went back to Faces when Submit became Create (D-146). The host answers with a 301
// (public/_redirects); this page is the static fallback.
export default function RequestFaceMoved() {
  redirect("/faces/request");
}
