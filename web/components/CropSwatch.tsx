import { cropMeta } from "@/lib/crops";

/** A plain colour accent in the crop's own hue. No pictograms. */
export default function CropSwatch({ id, className = "h-2.5 w-2.5" }: { id: string; className?: string }) {
  const m = cropMeta(id);
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full ${className}`}
      style={{ background: `hsl(${m.hue} 62% 48%)` }}
    />
  );
}
