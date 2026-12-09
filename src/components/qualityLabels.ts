import type { Chord } from '../theory';

/** Short display text for each chord quality. */
export const qualityLabels: Record<Chord['quality'], string> = {
  major: 'Major',
  minor: 'Minor',
  diminished: 'Dim.',
  major7: 'maj7',
  minor7: 'min7',
  dominant7: 'dom7',
  halfDiminished: 'ø7',
  diminished7: 'dim7',
};
