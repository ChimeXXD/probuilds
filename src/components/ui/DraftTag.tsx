// Marks an item that is still a draft. Shown only on the preview site, where drafts are listed (src/lib/drafts.ts).
export function DraftTag() {
  return <span className="type-caption pill bg-status-warning-bg py-0.5 [--pill-h:24px] [--pill-x:10px] text-status-warning">Draft</span>;
}
