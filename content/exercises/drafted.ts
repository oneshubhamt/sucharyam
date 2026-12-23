import type { Source } from '../../source/domain/exercise.ts';

/** Where the exercises before a knee replacement come from (docs/PREHAB_DRAFT.md). None has been checked by a physiotherapist yet. */
export const drafted = (number: number, leaflets: number): readonly Source[] => [
  {
    title: `Patient leaflets from hospitals in eight countries, read and counted (docs/PREHAB_DRAFT.md, exercise ${String(number)}: in ${String(leaflets)} of 31)`,
    gives: 'The starting position, the steps and what to take care over.',
  },
  {
    title: 'Drafted with the figure, for a physiotherapist to check',
    gives: 'The joint angles and their ranges, the muscles, the tempo and the breathing.',
  },
];
