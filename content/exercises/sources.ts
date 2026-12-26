import type { Source } from '../../source/domain/exercise.ts';

/** What the exercises are drafted from: each opened and read in December 2026, or, where the title says so, its abstract alone. */
const SOURCES = {
  aaos: ['American Academy of Orthopaedic Surgeons, Knee Conditioning Program (2017)', 'https://orthoinfo.aaos.org/globalassets/pdfs/2017-rehab_knee.pdf'],
  aaosAfterKnee: ['American Academy of Orthopaedic Surgeons, Total Knee Replacement Exercise Guide', 'https://orthoinfo.aaos.org/en/recovery/total-knee-replacement-exercise-guide/'],
  aaosKneecap: ['American Academy of Orthopaedic Surgeons, Patellofemoral Arthritis', 'https://orthoinfo.aaos.org/en/diseases--conditions/patellofemoral-arthritis/'],
  bangholm: ['Arthritis Research UK, Exercises for hip pain, on the site of an NHS practice', 'https://bangholmmedicalcentre.scot.nhs.uk/_common/getdocument?id=247959'],
  bolgla: ['Bolgla and Uhl, muscle activity in hip exercises, J Orthop Sports Phys Ther 2005 (abstract)', 'https://doi.org/10.2519/jospt.2005.35.8.487'],
  britishColumbia: ['British Columbia health authorities, Exercise guide for knee replacement surgery', 'https://www.northernhealth.ca/sites/northern_health/files/services/hospital-services/surgical-services/documents/exercise-guide-knee-replacement-surgery.pdf'],
  calderdale: ['Calderdale and Huddersfield NHS, Exercises for patients undergoing total knee replacement', 'https://plr.cht.nhs.uk/download/291/Exercises%20for%20Patients%20undergoing%20Total%20Knee%20Replacement%20A4'],
  cambridgeBreathing: ['Cambridge University Hospitals NHS, Breathing pattern disorders and physiotherapy', 'https://cuh.nhs.uk/patient-information/breathing-pattern-disorders-and-physiotherapy'],
  cambridgeHip: ['Cambridge University Hospitals NHS, Exercises before and after a hip injury or operation (2024)', 'https://cuh.nhs.uk/patient-information/exercises-for-patients-before-and-after-a-hip-injury-or-operation'],
  camc: ['CAMC, Knee replacement: pre-operative exercises (2021)', 'https://www.camc.org/sites/default/files/services/TVJoint/Knee%20Replacement%20EXERCISES%2036511-F21.pdf'],
  cdcJoints: ['CDC, Joint Range of Motion Study', 'https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html'],
  clevelandBreathing: ['Cleveland Clinic, Diaphragmatic Breathing (2022)', 'https://my.clevelandclinic.org/health/diseases/9445-diaphragmatic-breathing'],
  concord: ['Concord Hospital, Sydney, Total Knee Replacement booklet (2016)', 'https://www.slhd.nsw.gov.au/Concord/Orthopaedics/pdf/total_knee_replacement_book1.pdf'],
  escamilla: ['Escamilla, Knee biomechanics of the dynamic squat, Med Sci Sports Exerc 2001 (abstract)', 'https://doi.org/10.1097/00005768-200101000-00020'],
  fifeKnee: ['NHS Fife, Knee Osteoarthritis (2020)', 'https://www.nhsfife.org/media/37746/knee-osteoarthritis-english.pdf'],
  frederick: ['Frederick Health, Total Knee Replacement: pre and post operative exercises', 'https://www.frederickhealth.org/documents/content/REBRAND-Knee-Replacement.pdf'],
  gluteEmg: ['Boren and others, muscle activity of the buttock in rehabilitation exercises, 2011 (abstract)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3201064/'],
  gbmcHip: ['Greater Baltimore Medical Center, Direct anterior hip precautions', 'https://www.gbmc.org/sites/default/files/pdf/Rehab/Direct-anterior-hip-precautions.pdf'],
  guys: ["Guy's and St Thomas' NHS, Abdominal breathing (2025)", 'https://www.guysandstthomas.nhs.uk/health-information/abdominal-breathing'],
  harvard: ['Harvard Health, Strength training and blood pressure (2021)', 'https://www.health.harvard.edu/heart-health/strength-training-and-blood-pressure'],
  heartFoundation: ['British Heart Foundation, Exercise for blood pressure', 'https://www.bhf.org.uk/informationsupport/heart-matters-magazine/activity/exercise-for-blood-pressure'],
  huddersfield: ['University of Huddersfield and South West Yorkshire Partnership NHS, Relaxed Breathing (2013)', 'https://research.hud.ac.uk/media/assets/document/research/sharp/managingyourproblem/RelaxedBreathing.pdf'],
  kings: ["King's College Hospital NHS, Knee osteoarthritis (2021)", 'https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-943.1-knee-osteoarthritis.pdf'],
  kutzner: ['Kutzner and others, Loading of the knee joint in daily life, five people with a replaced knee, J Biomech 2010 (abstract)', 'https://doi.org/10.1016/j.jbiomech.2010.03.046'],
  llt: ['Later Life Training, Otago exercises, booklet for beginners (2018)', 'https://westsussex.everyonehealth.co.uk/wp-content/uploads/sites/4/2023/08/LLT-OEP-Booklet-Beginners-V4a-2018.pdf'],
  macadam: ['Macadam and Feser, activity of the buttock in body-weight exercise, a review, Int J Sports Phys Ther 2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6350668'],
  nhsBalance: ['NHS, Balance exercises', 'https://www.nhs.uk/live-well/exercise/balance-exercises/'],
  nhsStrength: ['NHS, Strength exercises', 'https://www.nhs.uk/live-well/exercise/strength-exercises/'],
  nia: ['National Institute on Aging, NIH, Workout to Go', 'https://www.govinfo.gov/content/pkg/GOVPUB-HE20-PURL-gpo62941/pdf/GOVPUB-HE20-PURL-gpo62941.pdf'],
  northernTrust: ['Northern Health and Social Care Trust, Knee osteoarthritis', 'https://www.northerntrust.hscni.net/service/physiotherapy-services/musculoskeletal-physiotherapy/knee-osteoarthritis/'],
  northMidlands: ['University Hospitals of North Midlands NHS, Knee Replacement Surgery (2026)', 'https://www.uhnm.nhs.uk/media/1rzpsrjc/approved-march-2026-knee-replacement-surg.pdf'],
  novaScotia: ['Nova Scotia Health, Standing Leg Exercises (2026)', 'https://www.nshealth.ca/sites/default/files/documents/0937-2026.08.05.pdf'],
  otago: ['University of North Carolina, Otago Exercise Program Activity Booklet (2024)', 'https://www.med.unc.edu/aging/cgwep/wp-content/uploads/sites/865/2024/04/Patient-Exercise-Guide_April-2024-Revision.pdf'],
  oxford: ['Oxford University Hospitals NHS, exercises before hip and knee replacement', 'https://www.ouh.nhs.uk/media/1jxbybzh/115311exercises.pdf'],
  plymouth: ['University Hospitals Plymouth NHS, Preparing for your knee replacement operation (2023)', 'https://www.plymouthhospitals.nhs.uk/display-pil/pil-preparing-for-your-knee-replacement-operation-6850'],
  reyes: ['Reyes and others, muscle activity in push-up lifts from a seat, Arch Phys Med Rehabil 1995 (abstract)', 'https://doi.org/10.1016/s0003-9993(95)80572-9'],
  royalBerkshire: ['Royal Berkshire NHS, Diaphragmatic breathing technique (2026)', 'https://www.royalberkshire.nhs.uk/media/o3enkdmc/diaphragmatic-breathing-technique_jan26.pdf'],
  royalOrthopaedic: ['Royal Orthopaedic Hospital NHS, Exercises for osteoarthritis of the knee', 'https://roh.nhs.uk/services-information/therapy/exercises-for-osteoarthritis-of-the-knee'],
  ruhBath: ['Royal United Hospitals Bath NHS, Diaphragmatic Breathing (2021)', 'https://www.ruh.nhs.uk/patients/patient_information/PHY044_Diaphragmatic_Breathing.pdf'],
  southampton: ['University Hospital Southampton NHS, Total knee replacement: exercises', 'https://www.uhs.nhs.uk/Media/UHS-website-2019/Patientinformation/Muscles,jointsandbones/Totalkneereplacement-exercises-4037-PIL.pdf'],
  southTees: ['South Tees Hospitals NHS, Hip abduction in standing', 'https://www.southtees.nhs.uk/resources/hip-abduction-in-standing/'],
  squeezes: ['Gluteal squeezes compared with bridges, a trial, PeerJ 2019', 'https://doi.org/10.7717/peerj.7287'],
  swleoc: ['South West London Elective Orthopaedic Centre NHS, Knee Replacement Booklet', 'https://www.stgeorges.nhs.uk/wp-content/uploads/2020/07/SWLEOC-Knee-Replacement-Booklet-PRINT.pdf'],
  umass: ['UMass Memorial Health, Leg and Knee Exercises: Step-Ups', 'https://ummhealth.org/health-library/leg-and-knee-exercises-step-ups'],
  versusArthritis: ["Versus Arthritis, Let's Move for Surgery", 'https://versusarthritis.org/media/2g5b5ldk/lets-move-for-surgery-exercise-booklet-interactive-pdf.pdf'],
  westernTrust: ['Western Health and Social Care Trust, Strength and Balance Exercises (2016)', 'https://westerntrust.hscni.net/download/272/later-years/13613/strength-and-balance-exercises.pdf'],
  worrell: ['Worrell and others, buttock and back-of-thigh activity at different angles, J Orthop Sports Phys Ther 2001 (abstract)', 'https://doi.org/10.2519/jospt.2001.31.12.730'],
  wyeValley: ['Wye Valley NHS Trust, Pre-operative total knee replacement exercises', 'https://wyevalley.nhs.uk/media/1454305/pre-operative-total-knee-replacement-exercises-for-website-251024.pdf'],
} as const;
export type SourceId = keyof typeof SOURCES;

/** What one of them gives an exercise. */
export const from = (id: SourceId, gives: string): Source => ({ title: SOURCES[id][0], url: SOURCES[id][1], gives });

/** What no source says: ours, said as such. */
export const ours = (gives: string): Source => ({ title: 'No source found: our own choice, for a physiotherapist to check', gives });
