import { WORDMARK } from "@/lib/logo-paths";
import { Logo } from "./Logo";

// The share cards' logo (316:888): the wordmark's own outline, since a saved card can't reach the page's copy.
export function CardLogo() {
  return <Logo size="card" wordmark={<path d={WORDMARK} fill="currentColor" />} />;
}
