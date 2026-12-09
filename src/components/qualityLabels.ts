import type { Chord } from '../theory';

/** Short display text for each chord quality. */
export const qualityLabels: Record<Chord['quality'], string> = {
  major: 'Major',
  minor: 'Minor',
  diminished: 'Dim.',
  major7: 'Maj7',
  minor7: 'Min7',
  dominant7: 'Dom7',
  halfDiminished: 'ø7',
  diminished7: 'Dim7',
  sus2: 'Sus2',
  sus4: 'Sus4',
  augmented: 'Aug.',
  add9: 'Add9',
  minorAdd9: 'Min add9',
  major9: 'Maj9',
  minor9: 'Min9',
  dominant9: 'Dom9',
  minor7flat9: 'Min7♭9',
  halfDiminishedFlat9: 'ø♭9',
};
