// The 18 px number style shared by the Attributes section, the build's details and the specializations. Kept out of
// BuildAttributes (a client module since D-136 (2)): a server component importing a value from a "use client" file
// gets a client reference, not the string.
// TODO(Chime): Figma's group names and values are 18 px Barlow Condensed with no text style; built as drawn.
export const NUMBER_SM = "font-display text-[18px] leading-[18px] font-extrabold";
