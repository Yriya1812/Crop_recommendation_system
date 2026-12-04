import { strataEdge } from "@/lib/scene";

type Props = {
  /** Colour of the section the edge belongs to. */
  fill: string;
  /** The thin transitional stratum that shows just above it. */
  band: string;
  seed: number;
  height?: number;
};

/**
 * The organic boundary between two soil horizons. Sits on top of its parent
 * section (which must be `relative`) and bleeds up into the section above.
 */
export default function StrataEdge({ fill, band, seed, height = 120 }: Props) {
  const front = strataEdge(1440, height, seed);
  const back = strataEdge(1440, height, seed + 31, 16);
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 block w-full"
      style={{ top: 1, transform: "translateY(-100%)", height }}
      viewBox={`0 0 1440 ${height}`}
      preserveAspectRatio="none"
    >
      <path d={back} fill={band} />
      <path d={front} fill={fill} />
    </svg>
  );
}
