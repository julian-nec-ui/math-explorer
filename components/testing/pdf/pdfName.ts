// (it. 1118, Julian: "the file's name begins with the app's, one word: MathExplorer; then the grade and the subject shortened")
// the names of the exported PDFs:
//   MathExplorer-G8-Vol-Test-Beginner-12-26-26_13-58-07.pdf · MathExplorer-G8-Vol-Lesson-03-Cone.pdf · MathExplorer-G8-Vol-All-Lessons.pdf
const APP = 'MathExplorer';
// a subject (its label in OPERATIONS) in short; one that isn't here: its own words
const SHORT: Record<string, string> = {
  Addition: 'Add', Subtraction: 'Sub', Multiplication: 'Mult', Division: 'Div', Fractions: 'Frac', 'Place Value': 'PlaceVal', 'Money & Time': 'Money',
  'Equal Fractions': 'EqFrac', 'Tenths & Hundredths': 'Tenths', Ratios: 'Ratios', Probabilities: 'Prob', 'Slope & Lines': 'Lines', Proportions: 'Prop',
  Equations: 'Equ', Pythagoras: 'Pyth', Functions: 'Func', 'Systems of Equations': 'Syst', Volume: 'Vol', 'Areas of Solids': 'Areas', Intervals: 'Int',
  'Union & Intersection': 'Union', Inequalities: 'Ineq', 'Square Roots': 'Roots', 'Quadratic Equations': 'Quad', 'Algebraic Fractions': 'AlgFrac',
  Factoring: 'Factor', 'Short Formulas': 'Formulas', 'Like Terms': 'LikeTerms',
};
// words as a file's name takes them: letters and digits, a dash between, each word with a capital
const words = (s: string): string => s.replace(/&/g, ' and ').replace(/[×÷]/g, ' by ').replace(/²/g, '2').replace(/Δ/g, 'Delta').replace(/['’]/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('-');
const two = (n: number): string => String(n).padStart(2, '0');
const head = (grade: number | null, opLabel: string): string => [APP, ...(grade ? [`G${grade}`] : []), SHORT[opLabel] ?? words(opLabel)].join('-');

/** the moment a test ended: month-day-year_time, "12-26-26_13-58-07" (24 hours, with the seconds; no ":", which file names can't have) */
export const endedAt = (at: number): string => {
  const d = new Date(at);
  return `${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getFullYear() % 100)}_${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}`;
};
/** a test's results: by the moment it ended, not the export's — each test taken has its own file, to compare them */
export const testFile = (grade: number | null, opLabel: string, level: string, at: number): string => `${head(grade, opLabel)}-Test-${words(level)}-${endedAt(at)}.pdf`;
/** a lesson (its number, its title), or all of a subject's */
export const lessonFile = (grade: number | null, opLabel: string, one: { n: number; title: string } | null): string => `${head(grade, opLabel)}-${one ? ['Lesson', two(one.n), words(one.title)].filter(Boolean).join('-') : 'All-Lessons'}.pdf`;
