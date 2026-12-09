import { GuitarVoicing } from '../domain/GuitarVoicing';
import type { Chord } from '../theory';

export type ChordTone = 'root' | 'third' | 'fifth' | 'seventh';
const toneLabels: Record<ChordTone, string> = { root: 'R', third: '3', fifth: '5', seventh: '7' };

/** Chord tone for a note, from its semitone distance above the root. */
function chordTone(semitones: number): ChordTone | undefined {
  if (semitones === 0) return 'root';
  if (semitones === 3 || semitones === 4) return 'third';
  if (semitones >= 6 && semitones <= 8) return 'fifth';
  if (semitones >= 9 && semitones <= 11) return 'seventh';
  return undefined;
}

function ChordDot({ cx, cy, tone }: { cx: number; cy: number; tone?: ChordTone }) {
  return (
    <>
      <circle className={tone && `tone-${tone}`} cx={cx} cy={cy} r="11" />
      <text className="tone" x={cx} y={cy} textAnchor="middle" dominantBaseline="central">
        {tone && toneLabels[tone]}
      </text>
    </>
  );
}

export function ChordLegend({ seventh = false }: { seventh?: boolean }) {
  return (
    <div className="chord-legend">
      <p className="hint tone-legend">
        {(seventh
          ? (['root', 'third', 'fifth', 'seventh'] as const)
          : (['root', 'third', 'fifth'] as const)
        ).map((tone) => (
          <span key={tone}>
            <i className={`tone-dot tone-${tone}`} aria-hidden="true" />
            {toneLabels[tone]} {tone}
          </span>
        ))}
      </p>
      <p className="hint symbol-legend">
        <span>○ open</span>
        <span>× muted</span>
        <span>◎ bass</span>
      </p>
    </div>
  );
}

export function ChordDiagram({
  chord,
  voicing = new GuitarVoicing(chord),
}: {
  chord: Chord;
  voicing?: GuitarVoicing;
}) {
  const base = voicing.baseFret;
  const bassString = voicing.frets.findIndex((fret) => fret >= 0);
  const bassFret = voicing.frets[bassString];
  return (
    <svg
      className="diagram"
      viewBox="0 0 190 180"
      role="img"
      aria-label={`${chord.name} guitar chord. Frets from low E to high E: ${voicing.frets.map((f) => (f < 0 ? 'muted' : f)).join(', ')}`}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={`f${i}`}
          x1="40"
          x2="160"
          y1={35 + i * 27}
          y2={35 + i * 27}
          strokeWidth={i === 0 && base === 1 ? 4 : 1}
        />
      ))}
      {voicing.frets.map((fret, i) => (
        <g key={i}>
          <line x1={40 + i * 24} x2={40 + i * 24} y1="35" y2="143" />
          {fret <= 0 ? (
            <text x={40 + i * 24} y="22" textAnchor="middle">
              {fret < 0 ? '×' : '○'}
            </text>
          ) : (
            <ChordDot
              cx={40 + i * 24}
              cy={35 + (fret - base + 0.5) * 27}
              tone={chordTone(
                (((GuitarVoicing.tuning[i] + fret - chord.root.pitchClass) % 12) + 12) % 12,
              )}
            />
          )}
          <text x={40 + i * 24} y="166" textAnchor="middle">
            {['E', 'A', 'D', 'G', 'B', 'E'][i]}
          </text>
        </g>
      ))}
      <circle
        className="bass-ring"
        cx={40 + bassString * 24}
        cy={bassFret > 0 ? 35 + (bassFret - base + 0.5) * 27 : 17}
        r="13"
      />
      <text x="4" y="53">
        {base}fr
      </text>
    </svg>
  );
}
