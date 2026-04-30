import { NoteName } from '../utils/noteUtils';

export interface StringNote {
  note: NoteName;
  octave: number;
}

export interface Tuning {
  id: string;
  name: string;
  /** Index 0 = string 6 (lowest/thickest), index 5 = string 1 (highest) */
  strings: [StringNote, StringNote, StringNote, StringNote, StringNote, StringNote];
  custom?: boolean;
}

export const PRESET_TUNINGS: Tuning[] = [
  {
    id: 'standard',
    name: 'Standard (EADGBe)',
    strings: [
      { note: 'E', octave: 2 },
      { note: 'A', octave: 2 },
      { note: 'D', octave: 3 },
      { note: 'G', octave: 3 },
      { note: 'B', octave: 3 },
      { note: 'E', octave: 4 },
    ],
  },
  {
    id: 'drop-d',
    name: 'Drop D (DADGBe)',
    strings: [
      { note: 'D', octave: 2 },
      { note: 'A', octave: 2 },
      { note: 'D', octave: 3 },
      { note: 'G', octave: 3 },
      { note: 'B', octave: 3 },
      { note: 'E', octave: 4 },
    ],
  },
  {
    id: 'open-g',
    name: 'Open G (DGDGBd)',
    strings: [
      { note: 'D', octave: 2 },
      { note: 'G', octave: 2 },
      { note: 'D', octave: 3 },
      { note: 'G', octave: 3 },
      { note: 'B', octave: 3 },
      { note: 'D', octave: 4 },
    ],
  },
  {
    id: 'dadgad',
    name: 'DADGAD',
    strings: [
      { note: 'D', octave: 2 },
      { note: 'A', octave: 2 },
      { note: 'D', octave: 3 },
      { note: 'G', octave: 3 },
      { note: 'A', octave: 3 },
      { note: 'D', octave: 4 },
    ],
  },
];

export const ASYNC_STORAGE_KEY = '@guitar_tuner/custom_tunings';
