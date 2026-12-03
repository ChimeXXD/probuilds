// Create's tabs (D-146, 3 Dec: Submit became Create), in the order they sit at the top of /create: the builder,
// the builds saved on this device, and the private club pages. Club pages need the database (CLUBS_ON).
export interface CreateTab {
  href: string;
  label: string;
}

export const NEW_BUILD: CreateTab = { href: "/create", label: "New build" };
export const MY_BUILDS: CreateTab = { href: "/create/builds", label: "My builds" };
export const CLUB_PAGES: CreateTab = { href: "/create/clubs", label: "Club pages" };

export const createTabs = (clubs: boolean): CreateTab[] => (clubs ? [NEW_BUILD, MY_BUILDS, CLUB_PAGES] : [NEW_BUILD, MY_BUILDS]);
