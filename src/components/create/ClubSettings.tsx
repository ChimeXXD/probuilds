import { buttonClass } from "@/components/ui/Button";
import { AskButton } from "./ClubForm";
import { PRIVATE_NOTE } from "./ClubView";

// A club page's settings, for its owner (D-147): the edit link (to change the page from another device), a new
// members' link (the old one stops working) and Delete. The last two ask once more.
export function ClubSettings({ busy, onCopyEdit, onNewLink, onDelete }: { busy: boolean; onCopyEdit: () => void; onNewLink: () => void; onDelete: () => void }) {
  return (
    <section aria-labelledby="club-settings" data-testid="club-settings" className="flex flex-col gap-4 border-t border-system-divider pt-6">
      <h2 id="club-settings" className="type-h4 text-text-primary">
        Page settings
      </h2>
      <Setting title="Change it from another device" text="Open your edit link there. Keep it to yourself: anyone with it can change the page.">
        <button type="button" data-testid="copy-edit-link" className={buttonClass("secondary", "w-full tablet:w-52", "small")} onClick={onCopyEdit}>
          Copy edit link
        </button>
      </Setting>
      <Setting title="Link passed around?" text="Make a new members' link. The old one stops working, so send the new one to your club.">
        <AskButton testId="new-club-link" label="Make a new link" ask="Old link stops. Sure?" disabled={busy} className="w-full tablet:w-52" onConfirm={onNewLink} />
      </Setting>
      <Setting title="Delete this page" text="For everyone: the members' link stops working.">
        <AskButton testId="delete-club" label="Delete page" ask="Delete for all. Sure?" disabled={busy} className="w-full tablet:w-52" onConfirm={onDelete} />
      </Setting>
      <p className="type-caption text-text-muted">{PRIVATE_NOTE}</p>
    </section>
  );
}

function Setting({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-bg-surface p-4 tablet:flex-row tablet:items-center tablet:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="type-label text-text-primary">{title}</h3>
        <p className="type-caption text-text-secondary">{text}</p>
      </div>
      {children}
    </div>
  );
}
