"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";

// The level picked with the build page's level switch, shared with Share build so the story cards and the saved
// images show it (Figma 492:9586, 492:9695; D-112 (3), D-114 (3)), and with the attributes, gauges and key stats, which
// follow it (the level guide, D-136 (2)). null until the switch is moved: everything then shows the build's own level.
// `still`: the change came from the keyboard or faster than a roll, so what follows it changes at once (D-120 (2)).
const Chosen = createContext<{ level: number | null; still: boolean; choose: (level: number, still?: boolean) => void }>({
  level: null,
  still: true,
  choose: () => {},
});

export function ChosenLevel({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ level: number | null; still: boolean }>({ level: null, still: true });
  const choose = useCallback((level: number, still = false) => setState({ level, still }), []);
  const value = useMemo(() => ({ ...state, choose }), [state, choose]);
  return <Chosen value={value}>{children}</Chosen>;
}

export const useChosenLevel = () => useContext(Chosen);
