import { cropMeta, type Category } from "@/lib/crops";

/**
 * A crop's identity mark: a tinted disc with a small botanical glyph for its
 * type. Colour is the crop's own hue, so it is recognisable without emoji.
 */
const GLYPHS: Record<Category, React.ReactNode> = {
  // wheat ear
  Cereal: (
    <>
      <path d="M16 28 V10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <g fill="currentColor">
        <ellipse cx="12.4" cy="21" rx="2.1" ry="3.5" transform="rotate(-38 12.4 21)" />
        <ellipse cx="19.6" cy="21" rx="2.1" ry="3.5" transform="rotate(38 19.6 21)" />
        <ellipse cx="12.4" cy="15.2" rx="2.1" ry="3.5" transform="rotate(-38 12.4 15.2)" />
        <ellipse cx="19.6" cy="15.2" rx="2.1" ry="3.5" transform="rotate(38 19.6 15.2)" />
        <ellipse cx="13.3" cy="9.6" rx="1.8" ry="3" transform="rotate(-38 13.3 9.6)" />
        <ellipse cx="18.7" cy="9.6" rx="1.8" ry="3" transform="rotate(38 18.7 9.6)" />
        <ellipse cx="16" cy="6" rx="1.9" ry="3.1" />
      </g>
    </>
  ),
  // seed pod
  Pulse: (
    <>
      <rect
        x="3.5"
        y="12"
        width="25"
        height="9"
        rx="4.5"
        transform="rotate(-35 16 16.5)"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <g fill="currentColor">
        <circle cx="10.3" cy="20.5" r="2.3" />
        <circle cx="16" cy="16.5" r="2.3" />
        <circle cx="21.7" cy="12.5" r="2.3" />
      </g>
    </>
  ),
  // fruit with a leaf
  Fruit: (
    <>
      <circle cx="16" cy="19" r="8.2" fill="currentColor" />
      <path d="M10.6 18.2 C10.8 15.6 12.6 13.8 15 13.2" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 11 C16 8.4 16.6 6.6 18.2 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17.4 9 C18.6 5.6 22 4.6 25 5.4 C24 8.8 20.6 10.2 17.4 9 Z" fill="currentColor" />
    </>
  ),
  // leafy sprig
  "Cash crop": (
    <>
      <path d="M16 28 V6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <g fill="currentColor">
        <path d="M16 22 C11 22.5 7.5 19.5 6.5 15.5 C11.5 15 15 17.5 16 22 Z" />
        <path d="M16 17 C21 17.5 24.5 14.5 25.5 10.5 C20.5 10 17 12.5 16 17 Z" />
        <path d="M16 12 C12.5 12.2 10 10 9.5 6.5 C13 6.3 15.4 8.4 16 12 Z" />
        <ellipse cx="16" cy="5.2" rx="1.8" ry="2.6" />
      </g>
    </>
  ),
};

export default function CropMark({ id, className = "h-10 w-10" }: { id: string; className?: string }) {
  const m = cropMeta(id);
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center rounded-full ${className}`}
      style={{
        background: `linear-gradient(145deg, hsl(${m.hue} 78% 86%), hsl(${m.hue} 62% 70%))`,
        color: `hsl(${m.hue} 58% 24%)`,
      }}
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-[64%] w-[64%]">
        {GLYPHS[m.category]}
      </svg>
    </span>
  );
}
