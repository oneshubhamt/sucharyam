import type { Source } from '../../source/domain/exercise.ts';
import { from, type SourceId } from './sources.ts';

/** Where the exercises before a knee replacement come from (docs/PREHAB_DRAFT.md). None has been checked by a physiotherapist yet. */
export const drafted = (number: number, inLeaflets: number, ...compared: readonly SourceId[]): readonly Source[] => [
  {
    title: `Patient leaflets from hospitals in eight countries, read and counted (docs/PREHAB_DRAFT.md, exercise ${String(number)}: in ${String(inLeaflets)} of 31)`,
    gives: 'The starting position, the steps and what to take care over.',
  },
  ...compared.map((id) => from(id, 'What the figure was compared with: the start, the movement and the support.')),
  {
    title: 'Drafted with the figure, for a physiotherapist to check',
    gives: 'The joint angles and their ranges, the muscles, the tempo and the breathing.',
  },
];
