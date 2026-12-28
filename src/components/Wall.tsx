import { useEffect, useState } from "react";
import type { Content } from "../content/types";
import { buildTiles, COLS, ROWS, type Spot, type Stage, type Tile } from "../lib/tiles";

const SIZE = 60;
const STAGES: Stage[] = ["raw", "checked", "modelled"];
const TILES = buildTiles();
const GAP = 14; // keeps the rejected row apart from the finished wall

function place(spot: Spot, apart: boolean): React.CSSProperties {
  const x = spot.col * SIZE + SIZE / 2;
  const y = spot.row * SIZE + SIZE / 2 + (apart ? GAP : 0);
  return { transform: `translate(${x}px, ${y}px) rotate(${spot.turn * 90}deg)` };
}

function TileShape({ tile, stage }: { tile: Tile; stage: Stage }) {
  const half = SIZE / 2;
  const disc = `M${-half} ${-half}H${half}A${SIZE} ${SIZE} 0 0 1 ${-half} ${half}Z`;
  const core = `M${-half} ${-half}H${-half + 27}A27 27 0 0 1 ${-half} ${-half + 27}Z`;
  const flagged = tile.bad && stage !== "raw";
  return (
    <g
      className={`tile ${tile.kind}${flagged ? " flagged" : ""}`}
      style={{
        ...place(stage === "modelled" ? tile.modelled : tile.raw, stage === "modelled" && tile.bad),
        transitionDelay: `${(tile.id * 37) % 420}ms`,
      }}
    >
      <rect x={-half} y={-half} width={SIZE} height={SIZE} className="ground" />
      {tile.bad ? <path d={`M${-half} ${half}L${half} ${-half}V${half}Z`} className="disc" /> : <path d={disc} className="disc" />}
      {!tile.bad && <path d={core} className="core" />}
      {flagged && <path d="M-13 -13L13 13M13 -13L-13 13" className="cross" />}
    </g>
  );
}

/** The hero picture: 108 tiles that go from raw to checked to modeled, once by themselves and then on request. */
export function Wall({ text }: { text: Content["wall"] }) {
  const [stage, setStage] = useState<Stage>("raw");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (touched) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = still
      ? [window.setTimeout(() => setStage("modelled"), 0)]
      : [window.setTimeout(() => setStage("checked"), 1100), window.setTimeout(() => setStage("modelled"), 2600)];
    return () => timers.forEach(window.clearTimeout);
  }, [touched]);

  return (
    <figure className="wall">
      <svg viewBox={`0 0 ${COLS * SIZE} ${ROWS * SIZE + GAP}`} role="img" aria-label={text.label}>
        {TILES.map((tile) => (
          <TileShape key={tile.id} tile={tile} stage={stage} />
        ))}
      </svg>
      <figcaption>
        <div className="steps">
          {STAGES.map((s) => (
            <button key={s} type="button" aria-pressed={s === stage} onClick={() => { setTouched(true); setStage(s); }}>
              {text.stages[s]}
            </button>
          ))}
        </div>
        <p aria-live="polite">{text.status[stage]}</p>
      </figcaption>
    </figure>
  );
}
