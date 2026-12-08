import { useState } from 'react';
import type { Progression } from '../domain/music';
import { SongExamples } from '../domain/SongExamples';

export function SongExample({ progression }: { progression: Progression }) {
  const [song] = useState(() => SongExamples.randomForProgression(progression));
  if (!song) return null;
  return <div className="song-example" aria-label="Song example">
    <div><a href={song.source} target="_blank" rel="noreferrer">{song.title}</a><span> · {song.artist}</span></div>
    <p>{song.note}</p>
  </div>;
}
