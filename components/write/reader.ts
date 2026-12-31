// (it. 1172, Julian) Write it: reads digits, +, − and = written by hand. No AI: only the shape of the lines (how far each written point is from a
// model's line) and the way of the hand along them (where it starts, where it turns). The models: how children write each sign, and how Julian did
/** a point: x, y, and in a cloud the way the line runs there */
export type Pt = number[];
export type Line = Pt[];
export type Box = { x: number; y: number; r: number; b: number; w: number; h: number; cx: number; cy: number };
export type Guess = { s: string; d: number };
const N = 44;
// the models: a sign is one or more strokes, in a box about 100 high; every way of writing a sign is one more model
const M: string[][] = [
  ['0', 'M40 0 C12 0 0 28 0 52 C0 80 14 100 40 100 C66 100 80 78 80 50 C80 24 66 0 40 0'],
  ['0', 'M34 0 C10 2 0 30 0 55 C0 82 10 100 28 100 C50 100 60 72 60 45 C60 18 52 0 30 2'],
  ['0', 'M50 0 C16 0 0 24 0 50 C0 78 18 100 50 100 C82 100 100 78 100 50 C100 24 84 0 50 0'],
  ['0', 'M62 6 C30 -8 2 34 2 62 C2 90 20 104 40 96 C66 86 84 44 76 20 C72 8 62 2 48 6'],
  ['1', 'M0 0 L0 100'], ['1', 'M22 0 L0 100'], ['1', 'M0 0 L14 100'],
  ['1', 'M0 26 L26 0 L26 100'], ['1', 'M0 34 L34 0 L28 100'], ['1', 'M0 14 L16 0 L16 100'],
  ['1', 'M0 26 L28 0 L28 100', 'M0 100 L56 100'], ['1', 'M26 0 L26 100', 'M0 100 L52 100'],
  ['2', 'M4 24 C10 -6 72 -8 72 26 C72 50 30 72 0 100 L78 100'],
  ['2', 'M0 18 C14 -4 66 -8 66 24 C66 54 26 80 0 98 C24 88 44 100 74 98'],
  ['2', 'M6 20 C18 -8 70 -4 66 28 C62 58 34 82 10 94 C-6 102 -4 82 12 84 C34 88 50 104 80 92'],
  ['2', 'M0 6 C30 -4 62 0 62 24 C62 48 24 74 0 100 L70 100'],
  ['2', 'M0 2 L62 2 L2 98 L70 98'],
  ['3', 'M4 12 C24 -8 74 -4 68 24 C64 42 40 46 26 46 C54 44 82 56 74 80 C66 106 18 102 0 86'],
  ['3', 'M4 0 L64 0 L32 38 C66 36 82 58 70 82 C56 106 16 102 0 88'],
  ['3', 'M0 8 C30 -8 62 0 58 24 C56 40 38 48 22 48 C48 50 68 62 58 84 C48 102 18 102 0 94'],
  ['3', 'M0 6 C40 -10 70 8 54 32 C46 44 30 44 24 46 C30 40 72 48 66 76 C60 104 20 104 4 90'],
  ['4', 'M30 0 L4 60 L76 60', 'M56 26 L52 100'], ['4', 'M6 0 L0 50 L66 50', 'M60 0 L58 100'], ['4', 'M52 100 L52 0 L0 66 L76 66'],
  ['4', 'M44 0 L0 64 L74 64', 'M52 34 L52 100'], ['4', 'M10 0 C2 30 0 46 4 50 C20 56 50 50 62 42', 'M64 0 L56 100'], ['4', 'M0 0 L2 46 C20 56 50 48 60 40 L64 0 L56 100'],
  ['5', 'M12 0 L6 44 C40 30 74 44 68 74 C62 104 18 104 0 88', 'M12 2 L68 0'], ['5', 'M68 0 L14 2 L8 44 C40 30 74 44 68 74 C62 104 18 104 0 88'],
  ['5', 'M60 2 C30 0 14 8 12 24 C12 42 58 40 60 70 C60 100 18 104 0 92'], ['5', 'M10 0 L8 40 C34 36 60 46 58 72 C56 98 20 104 0 96', 'M10 0 L56 4'],
  ['6', 'M52 0 C20 18 0 48 2 74 C6 106 64 106 64 74 C64 46 18 46 6 70'], ['6', 'M30 0 C10 26 0 54 0 74 C2 104 52 104 52 76 C52 54 14 54 4 76'],
  ['6', 'M64 6 C34 -4 4 32 2 66 C2 104 60 108 66 76 C70 50 26 46 6 66'], ['6', 'M14 0 C4 30 0 60 2 80 C8 104 50 102 52 78 C52 58 18 56 4 74'],
  ['7', 'M0 0 L68 0 L24 100'], ['7', 'M0 4 C20 4 48 4 70 0 C54 28 34 62 28 100'], ['7', 'M0 0 L68 0 L26 100', 'M16 50 L62 50'], ['7', 'M0 16 L2 0 L66 0 L30 100'], ['7', 'M0 0 L62 0 L56 100'],
  ['7', 'M0 0 L68 0 C50 40 36 66 32 100', 'M10 54 L64 46'],
  ['8', 'M60 12 C44 -8 6 0 10 24 C14 48 62 50 62 76 C62 106 0 106 2 76 C6 50 62 44 60 12'], ['8', 'M32 46 C2 42 4 0 32 0 C62 0 62 42 32 46 C-4 50 -6 100 32 100 C70 100 68 50 32 46'],
  ['8', 'M50 6 C24 -8 4 14 16 32 C30 50 56 56 54 80 C50 104 6 104 6 82 C6 60 56 38 56 14 C56 8 54 6 50 4'], ['8', 'M32 0 C4 0 4 44 32 44 C60 44 60 0 32 0', 'M32 44 C-4 44 -4 100 32 100 C68 100 68 44 32 44'],
  ['9', 'M62 14 C50 -8 2 -2 2 28 C4 56 56 54 62 18 L58 100'], ['9', 'M64 22 C60 -8 0 -8 0 26 C2 56 58 54 64 22 C66 50 54 84 30 100'], ['9', 'M58 10 C36 -10 0 8 2 32 C6 54 50 50 58 14 C60 40 56 74 50 100'],
  ['9', 'M66 20 C58 -8 2 -6 2 24 C4 52 58 52 66 18 C70 60 60 98 32 100 C18 100 8 94 4 88'], ['9', 'M30 0 C-6 0 -8 50 26 50 C62 50 62 0 30 0', 'M56 20 L52 100'],
  ['2', 'M0 20 C4 -6 42 -6 40 22 C38 50 30 72 22 97 L66 100'], ['2', 'M0 12 C10 -6 46 -4 42 22 C36 52 20 78 6 98 L60 100'], ['2', 'M0 6 C24 2 34 10 30 34 L24 96 L64 98'],
  ['4', 'M34 0 C8 32 -6 62 6 72 C22 80 50 74 62 38', 'M36 72 L36 100'], ['4', 'M30 0 C6 40 -4 66 10 70 L64 60', 'M58 34 C54 60 46 84 40 100'],
  ['7', 'M4 12 C16 -4 50 -2 50 8 C48 40 36 70 22 100', 'M6 56 L72 48'], ['7', 'M0 6 C22 2 40 2 48 0 L28 100', 'M8 50 L60 50'], ['7', 'M0 8 C20 -2 46 0 48 12 C46 44 34 74 26 100'],
  ['9', 'M44 4 C20 -8 -2 10 6 28 C14 44 44 38 50 18 C64 50 62 92 38 100 C22 102 10 96 6 88'], ['9', 'M52 8 C28 -12 0 4 4 26 C8 46 44 42 52 14 L56 60 C56 90 40 102 10 98'],
  ['3', 'M4 10 C20 -6 56 -4 52 22 C50 38 34 46 18 46 C46 46 64 58 60 80 C54 102 20 104 4 92'], ['3', 'M0 2 L52 2 C52 24 40 36 22 44 C52 44 64 60 58 82 C50 102 18 102 2 94'],
  ['5', 'M56 0 L10 4 L10 40 C32 34 56 44 54 70 C52 94 28 104 2 96'], ['5', 'M10 2 C8 20 6 32 6 42 C34 30 64 46 60 72 C56 100 22 104 0 90', 'M10 4 C26 4 44 2 58 0'],
  ['8', 'M54 8 C40 -8 8 -2 10 22 C12 44 50 48 52 74 C52 104 8 106 6 80 C6 56 50 46 54 20 C56 12 56 10 50 6'], ['0', 'M20 0 C0 16 -4 60 6 84 C16 106 44 102 50 74 C56 40 46 -2 20 0'],
  ['+', 'M40 0 L40 80', 'M0 40 L80 40'], ['+', 'M36 0 L42 90', 'M0 44 L70 38'], ['+', 'M0 40 L80 40 L40 0 L40 80'],
  ['+', 'M40 0 L40 80 L0 42 L80 40'], ['+', 'M40 0 L40 80 C20 90 -10 60 0 42 L80 40'], ['+', 'M0 40 L80 40 C90 20 60 -10 40 0 L40 80'],
  ['=', 'M0 0 L86 0 L0 34 L86 34'], ['=', 'M0 0 L86 0 C96 10 -8 24 0 34 L86 34'],
  // (it. 1185) a 2 whose tail is a line of its own, a 3 with its roof apart, going left
  ['2', 'M4 24 C10 -6 72 -8 72 26 C72 50 40 66 34 88', 'M8 100 L82 100'], ['2', 'M0 16 C14 -6 60 -6 60 22 C60 46 30 70 4 92', 'M4 98 L70 100'], ['3', 'M2 2 L58 2', 'M58 2 L28 40 C62 38 80 60 66 82 C54 104 14 102 0 88'], ['3', 'M0 4 L54 0', 'M54 0 C52 18 44 32 26 44 C62 42 74 60 62 82 C50 102 16 102 2 92'],
  ['−', 'M0 0 L100 0'], ['=', 'M0 0 L90 0', 'M0 34 L90 34'],
  ['×', 'M0 0 L70 80', 'M70 0 L0 80'], ['×', 'M0 0 L70 80 L70 0 L0 80'], ['×', 'M70 0 L0 80 L0 0 L70 80'], ['×', 'M0 0 L70 80 C92 60 90 14 70 0 L0 80'], ['×', 'M70 0 L0 80 C-22 60 -20 14 0 0 L70 80'],
];
// drawn by hand by Julian (29 Dec 2026): the same signs, as a real hand writes them
const HAND: string[][] = [
  ['0', 'M4 11 L0 22 L0 48 L5 69 L23 89 L35 96 L60 100 L67 99 L74 92 L80 69 L81 39 L79 28 L69 12 L54 1 L36 0 L13 12 L7 18 L4 27 L5 51'], ['0', 'M0 44 L0 69 L3 75 L11 83 L28 94 L43 99 L53 100 L64 92 L73 77 L77 59 L78 36 L75 22 L69 10 L61 2 L55 0 L50 3 L33 27 L0 60'], ['0', 'M38 8 L21 51 L15 84 L15 95 L17 97 L65 100 L85 96 L101 85 L106 74 L106 63 L90 40 L73 27 L41 13 L15 10 L0 0'],
  ['0', 'M53 0 L32 1 L21 8 L8 27 L0 54 L1 77 L11 92 L23 98 L49 100 L57 92 L66 79 L69 54 L62 40 L33 8'], ['0', 'M43 0 L27 14 L5 47 L0 65 L0 78 L3 83 L15 91 L32 98 L61 100 L92 99 L111 91 L118 84 L120 67 L109 49 L87 31 L46 15 L38 10'], ['0', 'M46 12 L23 14 L9 27 L1 46 L0 73 L8 86 L21 95 L33 99 L56 100 L69 93 L77 81 L78 47 L70 24 L56 4 L49 0 L31 0 L22 5 L10 15 L9 23'],
  ['1', 'M0 60 L38 1 L41 0 L48 26 L50 100'], ['1', 'M0 0 L1 100'], ['1', 'M0 36 L17 18 L42 0 L43 44 L35 92 L30 100'],
  ['1', 'M0 42 L33 0 L31 78 L35 100'], ['1', 'M1 0 L0 33 L2 56 L10 84 L18 100'], ['2', 'M0 5 L30 5 L61 0 L64 2 L19 58 L16 64 L18 67 L66 85 L142 100'],
  ['2', 'M25 19 L37 8 L56 0 L70 1 L70 13 L52 40 L0 97 L100 100'], ['2', 'M21 3 L33 1 L56 0 L61 2 L61 7 L41 33 L1 73 L1 79 L9 86 L22 94 L40 99 L77 98 L93 88 L105 70'], ['2', 'M31 1 L65 0 L68 9 L67 21 L52 52 L36 75 L11 99 L6 100 L1 97 L3 94 L20 90 L69 91 L86 83'],
  ['2', 'M7 38 L10 25 L16 17 L28 8 L50 0 L66 1 L76 15 L81 38 L81 53 L73 67 L58 82 L46 88 L18 97 L0 96 L4 90 L16 87 L46 88 L102 100 L107 100 L111 95'], ['2', 'M18 30 L25 18 L37 6 L49 1 L59 1 L66 13 L68 26 L61 41 L51 51 L31 65 L0 76 L48 93 L105 100'], ['3', 'M6 14 L44 1 L57 0 L58 6 L51 16 L18 35 L55 56 L59 62 L60 70 L54 84 L42 95 L0 100'],
  ['3', 'M0 1 L60 0 L14 44 L44 44 L52 48 L52 54 L46 71 L30 100'], ['3', 'M52 0 L91 0 L97 8 L97 16 L91 23 L80 28 L54 34 L41 33 L64 58 L64 66 L62 72 L56 80 L43 90 L26 97 L0 100'], ['3', 'M25 0 L95 1 L96 15 L88 24 L59 39 L45 41 L40 40 L39 37 L41 52 L49 68 L57 76 L82 90 L85 95 L69 99 L47 100 L0 100'],
  ['3', 'M23 0 L58 2 L63 7 L65 14 L63 16 L46 21 L76 34 L93 44 L104 59 L104 68 L98 74 L82 81 L53 91 L20 99 L0 98'], ['3', 'M16 0 L54 6 L67 13 L71 17 L71 23 L58 28 L41 32 L80 51 L85 56 L88 62 L76 75 L54 88 L15 99 L0 99'], ['4', 'M76 0 L47 21 L0 69 L58 56 L86 55 L81 41', 'M76 5 L81 54 L98 100'],
  ['4', 'M62 0 L31 30 L9 59 L0 76 L37 76 L66 70 L85 63 L79 38 L88 66 L94 100'], ['4', 'M27 0 L18 25 L0 57 L54 58', 'M39 34 L38 44 L18 100'], ['4', 'M14 0 L11 27 L0 56 L51 54 L84 48', 'M81 12 L81 62 L95 83 L109 100'],
  ['4', 'M0 0 L2 10 L34 50 L72 50 L105 39 L104 34', 'M61 13 L62 66 L66 81 L76 100'], ['4', 'M0 0 L0 61 L4 73 L10 77 L23 78 L40 69 L44 63', 'M40 47 L42 70 L49 89 L57 100'], ['5', 'M10 0 L10 9 L4 37 L56 36 L56 39 L46 55 L17 86 L0 100', 'M8 2 L38 2'],
  ['5', 'M7 20 L5 32 L45 29 L83 30 L96 37 L99 50 L98 56 L92 67 L71 87 L54 96 L33 100 L9 100 L0 98 L0 95', 'M7 12 L39 12 L91 0'], ['5', 'M10 22 L9 50 L40 64 L31 78 L0 100', 'M8 24 L23 10 L40 1 L46 0 L53 11'], ['5', 'M1 14 L0 51 L38 37 L61 31 L91 32 L95 35 L96 40 L93 57 L85 65 L53 90 L29 99 L12 100 L6 97 L1 90', 'M9 14 L43 9 L75 0'],
  ['5', 'M1 45 L2 51 L5 51 L94 43 L97 51 L96 61 L91 68 L81 77 L57 92 L32 99 L2 100', 'M0 34 L13 30 L64 0'], ['5', 'M9 14 L9 61 L71 59 L80 65 L85 72 L87 81 L85 85 L72 93 L49 99 L14 100 L0 90', 'M10 14 L49 14 L74 6 L78 0'], ['6', 'M100 6 L97 2 L87 0 L37 2 L16 11 L7 22 L7 40 L20 72 L40 96 L44 99 L56 100 L57 83 L54 79 L41 72 L18 71 L0 84'],
  ['6', 'M92 0 L80 0 L70 5 L55 17 L40 34 L33 52 L31 81 L37 94 L45 99 L65 99 L68 89 L67 81 L58 70 L48 65 L14 64 L0 70'], ['6', 'M39 0 L35 1 L25 11 L4 40 L0 57 L0 74 L7 90 L18 98 L34 100 L43 90 L45 73 L41 65 L36 61 L20 59 L2 71'], ['6', 'M81 0 L62 7 L27 30 L8 49 L0 62 L3 75 L16 94 L31 100 L43 100 L52 97 L57 89 L55 75 L42 55 L19 30'],
  ['6', 'M9 0 L5 4 L0 26 L0 51 L6 72 L19 92 L29 99 L38 100 L42 97 L46 87 L40 81 L30 77 L21 77 L15 81'], ['6', 'M60 0 L47 2 L24 20 L11 38 L8 54 L8 63 L13 75 L26 93 L46 100 L56 100 L59 98 L61 88 L48 75 L25 68 L0 66'], ['7', 'M0 1 L96 0 L74 100', 'M54 59 L115 59'],
  ['7', 'M0 13 L31 3 L45 0 L45 3 L30 45 L2 100', 'M1 37 L35 37 L46 41'], ['7', 'M0 0 L40 10 L56 10 L65 2 L34 63 L28 82 L26 100'], ['7', 'M20 3 L75 3 L85 0 L40 52 L20 81 L12 100', 'M0 54 L80 54'],
  ['7', 'M1 11 L56 8 L102 0 L39 67 L13 100', 'M9 67 L86 71 L89 78'], ['7', 'M0 15 L48 14 L65 11 L96 0 L50 100', 'M48 73 L119 77'], ['8', 'M0 17 L2 30 L14 42 L22 47 L32 48 L40 42 L50 27 L51 18 L49 10 L42 5 L29 0 L16 0 L12 5', 'M11 40 L11 60 L14 72 L25 88 L36 99 L48 100 L59 95 L64 86 L65 74 L60 65 L52 57 L40 50 L29 48'],
  ['8', 'M20 10 L53 11 L57 16 L57 29 L48 47 L28 73 L20 87 L18 99 L33 99 L42 92 L45 84 L42 72 L14 39 L3 18 L0 7 L0 2 L3 0 L10 1 L22 13'], ['8', 'M4 0 L20 1 L22 6 L21 17 L6 63 L2 84 L4 94 L15 100 L27 97 L32 91 L32 84 L27 66 L10 32 L0 0'], ['8', 'M40 0 L57 1 L63 4 L63 10 L33 36 L3 69 L0 78 L9 88 L20 95 L31 99 L44 100 L61 93 L70 79 L71 71 L67 63 L34 33 L34 23 L40 2'],
  ['8', 'M14 3 L25 0 L28 9 L2 58 L0 82 L9 95 L18 100 L29 100 L39 96 L48 82 L48 71 L45 65 L21 44 L8 23 L5 4 L13 0'], ['8', 'M18 0 L19 14 L7 46 L0 80 L2 93 L8 99 L14 99 L17 94 L17 80 L11 55 L11 32 L11 10 L15 2'], ['9', 'M26 3 L21 9 L20 27 L23 34 L29 39 L39 42 L49 42 L59 36 L72 22 L74 14 L72 8 L67 3 L57 0 L44 1 L18 15', 'M73 17 L71 55 L61 85 L46 95 L31 100 L13 99 L0 94'],
  ['9', 'M8 25 L8 40 L11 45 L20 49 L33 49 L50 40 L59 27 L61 17 L50 4 L42 1 L28 1 L13 10 L0 26 L1 33 L4 38 L10 33', 'M60 26 L61 62 L52 82 L40 92 L23 99 L7 100 L0 97'], ['9', 'M19 3 L11 3 L3 12 L0 22 L1 32 L6 40 L12 43 L35 44 L51 37 L62 28 L69 19 L67 11 L59 3 L47 0 L32 0 L13 5', 'M69 23 L71 100'], ['9', 'M19 1 L15 25 L16 36 L27 45 L39 46 L45 44 L53 39 L59 29 L61 17 L57 6 L44 0 L17 2', 'M60 26 L59 83 L39 96 L16 100 L9 100 L2 95 L0 91 L2 87'],
  ['9', 'M12 8 L7 8 L2 13 L0 21 L1 29 L18 42 L31 43 L37 39 L46 25 L50 15 L49 6 L41 1 L30 0 L8 9', 'M48 19 L48 72 L45 100'], ['9', 'M23 22 L22 32 L36 38 L54 37 L65 26 L63 16 L53 5 L39 1 L20 0 L16 3 L14 15 L14 21 L19 30', 'M62 29 L62 63 L56 74 L43 89 L32 96 L19 100 L9 100 L4 97 L0 89']
];
// (it. 1211) the letters of an equation: x (two lines that cross, two arcs back to back, a bar across, in one stroke) and y; then Julian's own, written on 31 Dec 2026
const NEAT_XY: string[][] = [
  ['x', 'M0 0 L70 90', 'M70 0 L0 90'], ['x', 'M0 0 L90 80', 'M90 0 L0 80'], ['x', 'M0 0 L46 90', 'M46 0 L0 90'], ['x', 'M0 0 L70 90 L70 0 L0 90'], ['x', 'M70 0 L0 90 L0 0 L70 90'],
  ['x', 'M0 6 C26 -8 34 10 36 50 C36 90 20 104 0 92', 'M82 6 C56 -8 42 10 40 50 C40 90 56 104 82 92'], ['x', 'M0 10 C22 -10 34 10 42 50 C50 92 66 108 88 88', 'M84 6 C60 0 50 30 42 50 C32 76 20 104 0 96'], ['x', 'M0 10 C22 -10 34 10 42 50 C50 92 66 108 88 88 C60 60 90 0 84 6 C60 0 50 30 42 50 C32 76 20 104 0 96'],
  ['y', 'M0 0 L30 48', 'M60 0 L6 100'], ['y', 'M0 0 L34 46', 'M68 0 L34 46 L34 100'], ['y', 'M0 0 C0 36 6 44 24 44 C44 44 54 24 56 0 C58 40 58 70 50 86 C42 104 16 104 4 88'], ['y', 'M0 0 C4 40 40 44 54 0 L48 74 C42 104 12 104 2 86'], ['y', 'M0 12 C10 -6 20 0 18 22 C16 48 40 50 58 4 L46 78 C40 104 12 106 4 84'], ['y', 'M0 0 L32 46 L64 0 L14 100'],
  // (it. 1212: a parenthesis is known by how it bends: `paren` in sums.ts; these say only how neat it is)
  ['(', 'M30 0 C-6 26 -6 74 30 100'], ['(', 'M22 0 C-2 24 -2 76 22 100'], [')', 'M0 0 C36 26 36 74 0 100'], [')', 'M0 0 C24 24 24 76 0 100'],
], HAND_XY: string[][] = [
  ['x', 'M101 16 L88 22 L39 52 L0 92', 'M3 0 L58 85 L78 100'], ['x', 'M9 4 L17 17 L42 42 L66 64 L86 78 L95 88', 'M80 0 L37 58 L8 94 L0 100'], ['x', 'M61 4 L47 33 L37 49 L0 82', 'M7 0 L8 17 L12 30 L26 63 L31 86 L36 100'], ['x', 'M21 15 L43 29 L105 83 L111 90', 'M102 0 L64 36 L41 55 L0 100'], ['x', 'M42 0 L46 1 L58 11 L65 23 L67 33 L67 51 L66 55 L59 63 L38 73 L14 79 L0 79', 'M85 0 L78 29 L64 59 L65 66 L80 81 L99 93 L116 99 L128 100'], ['x', 'M16 2 L23 3 L29 6 L44 21 L51 35 L54 48 L53 56 L44 73 L29 85 L19 88 L10 89 L0 84', 'M97 0 L90 0 L83 5 L65 26 L59 42 L58 62 L63 75 L70 84 L87 96 L101 100'], ['x', 'M23 0 L38 1 L48 10 L51 21 L53 60 L57 70 L70 83 L91 88', 'M105 1 L87 2 L80 6 L74 12 L52 54 L27 97 L15 100 L0 98'], ['x', 'M38 2 L48 12 L53 18 L56 49 L52 62 L44 77 L32 88 L16 98 L0 100', 'M94 0 L83 13 L64 49 L62 58 L62 81 L65 90 L72 96 L91 100 L113 99', 'M8 50 L98 49'], ['x', 'M67 0 L29 39 L2 74', 'M0 15 L52 57 L95 100'], ['x', 'M113 14 L105 17 L76 39 L34 78 L10 91 L0 99', 'M1 0 L27 19 L40 34 L92 80 L103 92 L107 100'], ['y', 'M15 0 L25 18 L37 27 L45 27 L50 25 L65 8 L51 67 L36 99 L28 99 L17 92 L6 81 L0 70'], ['y', 'M4 14 L5 4 L15 0 L16 5 L16 28 L19 31 L26 31 L40 26 L49 14 L52 7 L35 73 L31 99 L20 100 L7 91 L1 82 L1 65'], ['y', 'M7 0 L9 7 L16 17 L26 25 L33 28 L44 15 L49 1 L16 72 L0 100'], ['y', 'M0 7 L37 36', 'M53 0 L53 6 L41 34 L28 61 L11 87 L0 100'], ['y', 'M18 10 L28 21 L46 34 L68 58', 'M82 0 L81 11 L58 79 L54 87 L45 97 L35 100 L26 95 L5 76 L0 65'], ['y', 'M0 0 L11 9 L32 34 L43 41 L47 39 L54 29 L58 16 L58 6', 'M58 6 L57 24 L47 53 L40 67 L18 100'], ['y', 'M0 15 L41 46', 'M60 0 L60 6 L50 35 L43 45 L43 100'], ['y', 'M0 0 L3 6 L38 41', 'M72 0 L46 25 L42 30 L41 87 L39 100'], ['y', 'M0 12 L30 38 L54 53 L58 53 L68 33', 'M67 0 L66 20 L48 93 L37 99 L29 100 L14 98 L7 93'], ['y', 'M0 24 L7 24 L64 53', 'M80 0 L79 5 L79 25 L67 77 L57 92 L47 100 L40 100 L37 98 L23 85 L14 67']
];
const nums = (d: string): string[] => d.match(/[MLC]|-?\d+(\.\d+)?/g) ?? [];
export const line = (d: string): Line => { const t = nums(d), out: Line = []; let c = '', p: Pt = [0, 0]; for (let i = 0; i < t.length;) { if (/[MLC]/.test(t[i])) c = t[i++]; const g = (n: number): Pt => [+t[i + n * 2], +t[i + n * 2 + 1]]; if (c === 'C') { const [a, b, e] = [g(0), g(1), g(2)]; for (let k = 1; k <= 14; k++) { const u = k / 14, v = 1 - u; out.push([0, 1].map(j => v * v * v * p[j] + 3 * v * v * u * a[j] + 3 * v * u * u * b[j] + u * u * u * e[j])); } p = e; i += 6; } else { p = g(0); out.push(p); i += 2; } } return out; };
export const lenOf = (s: Line): number => { let l = 0; for (let i = 1; i < s.length; i++) l += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return l; };
export const boxOf = (ss: Line[]): Box => { let a = [1e9, 1e9, -1e9, -1e9]; for (const s of ss) for (const p of s) a = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])]; return { x: a[0], y: a[1], r: a[2], b: a[3], w: a[2] - a[0], h: a[3] - a[1], cx: (a[0] + a[2]) / 2, cy: (a[1] + a[3]) / 2 }; };
// N points at equal steps along the strokes, each with the way the line runs there (0 … π: forwards or backwards is the same)
const counts = (ss: Line[], n = N): number[] => { const all = ss.reduce((l, s) => l + Math.max(lenOf(s), 1e-3), 0); return ss.map(s => Math.max(2, Math.round((n * lenOf(s)) / all))); };
export const cloud = (ss: Line[], n = N): Line => {
  const all = ss.reduce((l, s) => l + Math.max(lenOf(s), 1e-3), 0), out: Line = [];
  ss.forEach(s => { const L = lenOf(s), k = Math.max(2, Math.round((n * L) / all)); let i = 1, at = 0; for (let j = 0; j < k; j++) { const want = (L * j) / (k - 1); while (i < s.length - 1 && at + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]) < want) { at += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); i++; } const a = s[i - 1], b = s[Math.min(i, s.length - 1)] ?? a, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = Math.min(1, (want - at) / d); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0]); }
    const f = out.length - k; for (let j = 0; j < k; j++) { const a = out[f + Math.max(0, j - 2)], b = out[f + Math.min(k - 1, j + 2)]; out[f + j][2] = Math.atan2(b[1] - a[1], b[0] - a[0]); } });
  return out;
};
// in a box 1 high (or 1 wide), its middle at 0; the shape is kept, only a little stretched towards the usual width
const fit = (pts: Line, lean = 0): Line => { const q = pts.map(p => [p[0] + lean * p[1], p[1], p[2]]), b = boxOf([q]), k = 1 / Math.max(b.w, b.h, 1e-6), r = Math.min(b.w, b.h) / Math.max(b.w, b.h, 1e-6), wide = b.h >= b.w && r > 0.3 ? 0.66 / Math.max(0.45, r) : 1; const sx = k * (b.h >= b.w ? 1 + (wide - 1) * 0.6 : 1); return q.map(p => [(p[0] - b.cx) * sx, (p[1] - b.cy) * k, Math.atan2(Math.sin(p[2]) * k, Math.cos(p[2]) * sx)]); };
const turn = (a: number, b: number): number => { const d = Math.abs(a - b) % Math.PI; return d > Math.PI / 2 ? Math.PI - d : d; };
const half = (A: Line, B: Line, cap: number): number => { let s = 0; for (const p of A) { let m = 1e9; for (const q of B) { const dx = p[0] - q[0], dy = p[1] - q[1], d = dx * dx + dy * dy; if (d >= m) continue; const t = turn(p[2], q[2]), e = d + 0.022 * t * t; if (e < m) m = e; } s += Math.sqrt(m); if (s > cap) return 1e9; } return s / A.length; };
const apart = (A: Line, B: Line, best: number): number => { const cap = best * 2 * Math.max(A.length, 1), a = half(A, B, cap); if (a > best * 2) return 1e9; return (a + half(B, A, best * 2 * B.length)) / 2; };
type Model = { s: string; n: number; k: number[]; c: Line; own?: boolean };
const NEATS = M.length + NEAT_XY.length, MODELS: Model[] = [...M, ...NEAT_XY, ...HAND, ...HAND_XY].map(([s, ...d]) => { const ss = d.map(line); return { s, n: d.length, k: counts(ss), c: fit(cloud(ss)) }; });
/** the child's own signs, as it said they are */
export const mine: Model[] = [];
export const learn = (s: string, strokes: Line[]): void => { mine.push({ s, n: strokes.length, k: counts(strokes), c: fit(cloud(strokes)), own: true }); if (mine.length > 80) mine.shift(); };
// the way of the hand: both lines walked from start to end together, a point of one beside the next points of the other; a stroke may have been drawn backwards
const walk = (A: Line, B: Line, back: boolean, cap: number): number => {
  const n = A.length, m = B.length, W = Math.max(6, Math.abs(n - m) + 4); let P = new Float64Array(m + 1).fill(1e9), Q = new Float64Array(m + 1); P[0] = 0;
  for (let i = 1; i <= n; i++) { Q.fill(1e9); const a = A[i - 1], c = Math.round((i * m) / n); let low = 1e9; for (let j = Math.max(1, c - W); j <= Math.min(m, c + W); j++) { const b = back ? B[m - j] : B[j - 1], dx = a[0] - b[0], dy = a[1] - b[1], t = (1 - Math.cos(a[2] - b[2] - (back ? Math.PI : 0))) / 2, d = Math.sqrt(dx * dx + dy * dy + TURN * t); Q[j] = d + Math.min(P[j - 1], P[j] + 0.01, Q[j - 1] + 0.01); if (Q[j] < low) low = Q[j]; } if (low > cap * n) return 1e9; [P, Q] = [Q, P]; } return P[m] / n;
};
const parts = (c: Line, k: number[]): Line[] => { const l: Line[] = []; let i = 0; for (const n of k) { l.push(c.slice(i, i + n)); i += n; } return l; };
const way = (A: Line[], B: Line[]): number => { const one = (a: Line, b: Line) => Math.min(walk(a, b, false, 0.6), walk(a, b, true, 0.6) + 0.012), tot = A.reduce((n, a) => n + a.length, 0), sum = (B: Line[]) => A.reduce((s, a, i) => s + Math.min(one(a, B[i]), 0.6) * a.length, 0) / tot; return A.length === 1 ? sum(B) : A.length === 2 ? Math.min(sum(B), sum([B[1], B[0]]) + 0.004) : 0.6; };
// two signs that look alike are told apart by what makes them different, not by the whole shape: z > 0 speaks for `a`, and |z| = 3 is about 95 %
type Best = Record<string, number>;
const settle = (best: Best, a: string, b: string, z: number): void => { const lo = Math.min(best[a], best[b]), gap = Math.min(0.05, (Math.abs(z) / 3) * SURE); best[a] = z >= 0 ? lo : lo + gap; best[b] = z >= 0 ? lo + gap : lo; };
const edge = (p: Line, best: Best): void => {
  const l = Object.entries(best).sort((a, b) => a[1] - b[1]), top = l.slice(0, 2).map(x => x[0]), has = (a: string, b: string) => (top.includes(a) && best[b] !== undefined && best[b] < l[0][1] + 0.06) || (top.includes(b) && best[a] !== undefined && best[a] < l[0][1] + 0.06), n = p.length, b = boxOf([p]);
  // 1 or 7: the roof lies flat on a 7; the more it climbs and the shorter it is beside the leg, the more it is a 1
  if (has('1', '7')) { const a = p[0], e = p[n - 1]; let k = 0, far = 0; p.forEach((q, i) => { const f = Math.abs((q[0] - a[0]) * (e[1] - a[1]) - (q[1] - a[1]) * (e[0] - a[0])); if (f > far) { far = f; k = i; } }); const c = p[k], roof = Math.hypot(c[0] - a[0], c[1] - a[1]), leg = Math.hypot(e[0] - c[0], e[1] - c[1]), up = Math.atan2(a[1] - c[1], c[0] - a[0]) * 57.3; if (far > 0.06 * Math.hypot(b.w, b.h) && c[0] > a[0] && k < 0.6 * n) settle(best, '7', '1', (20 - up) / 5 + (Math.min(roof / leg, 0.8) - 0.5) / 0.13); else if (far <= 0.06 * Math.hypot(b.w, b.h)) settle(best, '1', '7', 4); }
  // 0, 6 or 9: how much of the sign its ring is. A line that comes back over its own beginning makes a 0; a tail above the ring a 6, below it a 9
  const s = top.find(x => x === '6' || x === '9') ?? (top[0] === '0' ? (best['6'] ?? 1) < (best['9'] ?? 1) ? '6' : '9' : null);
  if (s && has('0', s)) { let I = -1, J = -1; for (let i = 0; i < n && I < 0; i++) for (let j = n - 1; j > i + 14; j--) if (Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) < 0.11 * b.h) { I = i; J = j; break; } if (I >= 0) { const o = boxOf([p.slice(I, J + 1)]); settle(best, '0', s, (o.h / b.h - 0.83) / 0.035); } }
};
/** this much nearer than the next one: sure (about 95 %) */
export const SURE = 0.02;
const WAY = 0.5, TURN = 0.1, MISS = 0.012;
// what one group of strokes may be: the nearest models, the best of each sign
export const signs = (ss: Line[], only?: string): Guess[] => {
  const pts = cloud(ss), ks = counts(ss), best: Best = {}, tries = [0, 0.22, -0.18].map(l => fit(pts, l)), near: { m: Model; d: number; a: number }[] = []; let top = 0.2, told = { s: '', d: 1 };
  for (const m of [...mine, ...MODELS]) { if (only ? !only.includes(m.s) : /[xy()]/.test(m.s)) continue; /* (the letters only where they are asked for: in an equation) */ const d = apart(tries[0], m.c, Math.min(0.2, top + 0.08)); if (d < 0.25) { near.push({ m, d, a: 0 }); if (d < top) top = d; } }
  for (const n of near) if (n.d < top + 0.06) for (const i of [1, 2]) { const e = apart(tries[i], n.m.c, n.d) + 0.006; if (e < n.d) { n.d = e; n.a = i; } } for (const n of near) if (n.d < top) top = n.d;
  for (const { m, d, a } of near) { if (d > top + 0.07) continue; const w = m.n === ss.length ? way(parts(tries[a], ks), parts(m.c, m.k)) : 1e9, e = (w < 1 ? (1 - WAY) * d + WAY * w * 0.62 : d * 1.15 + MISS) + (Math.abs(m.n - ss.length) > 1 ? 0.012 : 0) - (m.own ? 0.012 : 0); if (e < (best[m.s] ?? 0.3)) best[m.s] = e; if (m.own && e < told.d) told = { s: m.s, d: e }; }
  if (told.d < 0.035) { for (const k in best) if (k !== told.s) best[k] = Math.max(best[k], told.d + SURE); best[told.s] = told.d; } // the child has said what this shape is
  else if (ss.length === 1) edge(cloud(ss, 48), best);
  return Object.entries(best).map(([s, d]) => ({ s, d })).sort((a, b) => a.d - b.d);
};
// how far a sign is from the neat ways of writing it
export const far = (s: string, ss: Line[]): number => { const c = [0, 0.15, -0.12].map(l => fit(cloud(ss), l)); return Math.min(0.3, ...MODELS.slice(0, NEATS).filter(m => m.s === s).map(m => Math.min(...c.map(p => apart(p, m.c, 0.3))))); };
