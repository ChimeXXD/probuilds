import { redirect } from "next/navigation";

// Submit became Create (D-146). The host answers /submit with a 301 (public/_redirects); this page is the static
// fallback: the export writes it as a page that sends the browser on.
export default function SubmitMoved() {
  redirect("/create");
}
