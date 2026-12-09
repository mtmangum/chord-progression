import { GuitarVoicing } from '../domain/GuitarVoicing';
import type { Chord } from '../theory';

export type ChordTone = 'root' | 'third' | 'fifth' | 'seventh' | 'ninth';
/** Suspended tones take the third's color; both ninths share one. */
const roleTones: Record<string, ChordTone> = {
  R: 'root',
  '2': 'third',
  '3': 'third',
  '4': 'third',
  '5': 'fifth',
  '7': 'seventh',
  '9': 'ninth',
  '♭9': 'ninth',
};
const roleNames: Record<string, string> = {
  R: 'root',
  '2': 'second',
  '3': 'third',
  '4': 'fourth',
  '5': 'fifth',
  '7': 'seventh',
  '9': 'ninth',
  '♭9': 'flat ninth',
};

function ChordDot({ cx, cy, role }: { cx: number; cy: number; role?: string }) {
  return (
    <>
      <circle className={role && `tone-${roleTones[role]}`} cx={cx} cy={cy} r="11" />
      <text className="tone" x={cx} y={cy} textAnchor="middle" dominantBaseline="central">
        {role}
      </text>
    </>
  );
}

/** Legend for the tones the shown voicing actually sounds. */
export function ChordLegend({ chord, voicing }: { chord: Chord; voicing: GuitarVoicing }) {
  const sounded = new Set(voicing.midiNotes.map((note) => note % 12));
  const roles = chord.roles.filter((_, i) => sounded.has(chord.notes[i].pitchClass));
  return (
    <div className="chord-legend">
      <p className="hint tone-legend">
        {roles.map((role) => (
          <span key={role}>
            <i className={`tone-dot tone-${roleTones[role]}`} aria-hidden="true" />
            {role} {roleNames[role]}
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
              role={
                chord.roles[
                  chord.notes.findIndex(
                    (note) => note.pitchClass === (GuitarVoicing.tuning[i] + fret) % 12,
                  )
                ]
              }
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
