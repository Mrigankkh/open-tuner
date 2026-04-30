export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
export type NoteName = (typeof NOTE_NAMES)[number];

export interface DetectedNote {
  note: NoteName;
  octave: number;
  /** Cents deviation from the nearest semitone (-50 to +50) */
  centsFromNearest: number;
  midiNote: number;
  frequency: number;
}

/** A440 equal temperament: midi 69 = A4 = 440 Hz */
export function frequencyToNote(frequency: number): DetectedNote {
  const midiFloat = 12 * Math.log2(frequency / 440) + 69;
  const midiNote = Math.round(midiFloat);
  const centsFromNearest = (midiFloat - midiNote) * 100;
  const octave = Math.floor(midiNote / 12) - 1;
  const note = NOTE_NAMES[((midiNote % 12) + 12) % 12];
  return { note, octave, centsFromNearest, midiNote, frequency };
}

export function noteToFrequency(note: NoteName, octave: number): number {
  const semitone = NOTE_NAMES.indexOf(note);
  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Returns cents deviation of `frequency` from the target note+octave.
 * Positive = sharp, negative = flat.
 */
export function centsFromTarget(
  frequency: number,
  targetNote: NoteName,
  targetOctave: number,
): number {
  const targetFreq = noteToFrequency(targetNote, targetOctave);
  return 1200 * Math.log2(frequency / targetFreq);
}

/** Clamp cents to ±50 for needle display */
export function clampCents(cents: number): number {
  return Math.max(-50, Math.min(50, cents));
}
