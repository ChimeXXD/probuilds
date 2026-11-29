"use client";

import { useState } from "react";
import { Icon } from "@/components/shell/Icon";
import { PRESS_CARD, STATE_TRANSITION } from "@/components/ui/interaction";
import { usePressVerb } from "@/components/ui/usePressVerb";

// Figma "Embed facade" (203:346): a bg/raised card, 12 px corners; the poster with a 56 px play button; then the
// video's title (Label/Default) and "<channel> · Tap to play" (Label/Caption, muted), 16 px in, 2 px apart.
// The poster is the video's own YouTube thumbnail (Chime, 29 Nov: "it should show the actual thumbnail"; D-135,
// superseding D-10 and A-05 for tutorial thumbnails), 16:9, from i.ytimg.com (no cookies), loaded when it nears the
// screen. The player itself still loads only on the tap (rule 5, SPEC §Acceptance): the poster becomes the
// youtube-nocookie.com player, which starts at once since the tap asked for it. "Click to play" with a mouse (audit
// #23). The button is named by what it shows, title first (audit #26: "Play <title>" didn't match the visible words).
export function EmbedFacade({ embed }: { embed: { videoId: string; title: string; channel: string } }) {
  const [playing, setPlaying] = useState(false);
  const verb = usePressVerb();
  const meta = (
    <span className="flex flex-col gap-0.5 p-4 text-left">
      <span className="type-label text-text-primary">{embed.title}</span>
      <span className="type-caption text-text-muted">{playing ? embed.channel : `${embed.channel} · ${verb} to play`}</span>
    </span>
  );
  if (playing) {
    return (
      <div data-testid="embed-facade" className="flex flex-col overflow-hidden rounded-md bg-bg-raised">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(embed.videoId)}?autoplay=1&rel=0`}
          title={embed.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="aspect-video w-full border-0 bg-bg-surface"
        />
        {meta}
      </div>
    );
  }
  return (
    <button
      type="button"
      data-testid="embed-facade"
      onClick={() => setPlaying(true)}
      className={`group flex w-full flex-col overflow-hidden rounded-md bg-bg-raised hover:bg-hover-fill-raised ${STATE_TRANSITION} ${PRESS_CARD}`}
    >
      {/* Hover (D-121 (1)): the play button brightens; press 0.98. The button sits on a disc of the page colour so it reads on any
          thumbnail, light or dark. */}
      <span className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export; YouTube's own thumbnail */}
        <img
          src={`https://i.ytimg.com/vi/${encodeURIComponent(embed.videoId)}/hqdefault.jpg`}
          alt=""
          width={480}
          height={360}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          data-testid="embed-thumbnail"
          className="absolute inset-0 size-full object-cover"
        />
        <span className={`relative flex size-16 items-center justify-center rounded-full bg-bg-page/80 text-text-primary group-hover:bg-bg-page/95 ${STATE_TRANSITION}`}>
          <Icon name="play" size={40} />
        </span>
      </span>
      {meta}
    </button>
  );
}
