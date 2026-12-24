import type { Source } from '../../source/domain/exercise.ts';

/** Published instructions that the moving figure was compared with on 24 December 2026, each opened and read (docs/FIGURE.md §2). */
const LEAFLETS = {
  aaos: ['American Academy of Orthopaedic Surgeons, Knee Conditioning Program (2017)', 'https://orthoinfo.aaos.org/globalassets/pdfs/2017-rehab_knee.pdf'],
  llt: ['Later Life Training, Otago exercises, booklet for beginners (2018)', 'https://westsussex.everyonehealth.co.uk/wp-content/uploads/sites/4/2023/08/LLT-OEP-Booklet-Beginners-V4a-2018.pdf'],
  otago: ['University of North Carolina, Otago Exercise Program Activity Booklet (2024)', 'https://www.med.unc.edu/aging/cgwep/wp-content/uploads/sites/865/2024/04/Patient-Exercise-Guide_April-2024-Revision.pdf'],
  oxford: ['Oxford University Hospitals NHS, exercises before hip and knee replacement', 'https://www.ouh.nhs.uk/media/1jxbybzh/115311exercises.pdf'],
  southampton: ['University Hospital Southampton NHS, Total knee replacement: exercises', 'https://www.uhs.nhs.uk/Media/UHS-website-2019/Patientinformation/Muscles,jointsandbones/Totalkneereplacement-exercises-4037-PIL.pdf'],
  wyeValley: ['Wye Valley NHS Trust, Pre-operative total knee replacement exercises', 'https://wyevalley.nhs.uk/media/1454305/pre-operative-total-knee-replacement-exercises-for-website-251024.pdf'],
} as const;
type Leaflet = keyof typeof LEAFLETS;

const comparedWith = (...leaflets: readonly Leaflet[]): readonly Source[] =>
  leaflets.map((leaflet) => ({ title: LEAFLETS[leaflet][0], url: LEAFLETS[leaflet][1], gives: 'What the figure was compared with: the start, the movement and the support.' }));

/** Where the exercises before a knee replacement come from (docs/PREHAB_DRAFT.md). None has been checked by a physiotherapist yet. */
export const drafted = (number: number, inLeaflets: number, ...compared: readonly Leaflet[]): readonly Source[] => [
  {
    title: `Patient leaflets from hospitals in eight countries, read and counted (docs/PREHAB_DRAFT.md, exercise ${String(number)}: in ${String(inLeaflets)} of 31)`,
    gives: 'The starting position, the steps and what to take care over.',
  },
  ...comparedWith(...compared),
  {
    title: 'Drafted with the figure, for a physiotherapist to check',
    gives: 'The joint angles and their ranges, the muscles, the tempo and the breathing.',
  },
];
