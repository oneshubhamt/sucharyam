import type { Source } from '../../source/domain/exercise.ts';
import { from, type SourceId } from './sources.ts';

/** Where the first eighteen exercises come from: the leaflets, counted by their number in docs/PREHAB_DRAFT.md. None has been checked by a physiotherapist yet. */
export const drafted = (number: number, inLeaflets: number, ...compared: readonly SourceId[]): readonly Source[] => [
  {
    title: `Patient leaflets from hospitals in eight countries, read and counted: in ${String(inLeaflets)} of 31 (docs/PREHAB_DRAFT.md, exercise ${String(number)})`,
    gives: 'The starting position, the steps and what to take care over.',
  },
  ...compared.map((id) => from(id, 'What the figure was compared with: the start, the movement and the support.')),
  {
    title: 'Drafted with the figure, for a physiotherapist to check',
    gives: 'The joint angles and their ranges, the muscles (for some, with the research named in the same draft), the tempo and the breathing.',
  },
];
