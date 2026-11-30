// The landing's ground (globals.css .page-ground): the page's gradient and a film of grain, fixed behind everything
// so it doesn't scroll. Pages that take it: Builds and its archetype pages, Faces, Changelog, Submit and Request.
// The build page keeps its plain page colour (Chime, 30 Nov: "leave it as is").
export function PageGround() {
  return (
    <div aria-hidden="true" className="page-ground pointer-events-none fixed inset-0 -z-1">
      <svg className="size-full opacity-14 mix-blend-overlay light:opacity-22 light:mix-blend-multiply">
        <filter id="page-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.97  0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 0.5 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#page-grain)" />
      </svg>
    </div>
  );
}
