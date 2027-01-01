// (it. 1151, Julian: "shields … full of explanations and icons") what stands on each level's shield, for every subject: a sentence, then
// three things the test asks — its drawing (reelIcons.ts), a name of at most 18 letters, a few words (29), an example (30). They say
// what the level's questions are (the `kinds` in ./../model/*Model.tsx): change them together.
export type ReelThing = readonly [icon: string, name: string, about: string, example: string];
export type ReelShield = { say: string; k: readonly ReelThing[] };
const s = (say: string, ...k: string[]): ReelShield => ({ say, k: k.map(x => x.split('|').map(y => y.trim()) as unknown as ReelThing) });

export const REEL_WORDS: Record<string, readonly ReelShield[]> = {
  // ——— grade 8 ———
  equations: [
    s('To warm up: a balance, then one move, then two.', 'balance|The balance|how much is one x?|2x + 1 = 9', 'div|Times, divided by|share it in equal parts|6x = 24', 'steps|Two steps|the number first, then divide|4x + 3 = 19'),
    s('Two moves, a minus in the way, and the first parentheses.', 'minus|With a minus|add it back first|4x − 2 = 30', 'brackets|Parentheses|the number multiplies all inside|3(x + 2) = 18', 'check|Check an answer|put it in, and see|4x + 2 = 18: is x = 4?'),
    s('x on both sides, parentheses, and only a part of x.', 'sides|x on both sides|bring them all to one side|5x + 7 = x + 39', 'frac|A fraction of x|make the x whole|3/4 x + 2 = 11', 'count|How many solutions|one, none, or every x|2x + 3 = 2x + 5'),
    s('Two parentheses, two fractions, two plans. And a mistake to find.', 'brackets|Two parentheses|a minus before the second|3(2x − 1) − 2(x + 4) = 5', 'frac|Two fractions|times the LCM, and they go|1/2 x + 1/3 x = 10', 'compare|Which plan?|when do both cost the same?|3x + 20 = 5x + 8'),
  ],
  // ——— grade 6 ———
  onestep: [
    s('What is x? One move finds it, and you can try numbers too.', 'plus|A plus|undo it with a minus|x + 5 = 12', 'times|Boxes, all the same|share into equal parts|3x = 12', 'check|Which one works?|put it in, and see|x + 6 = 14: 7, 8 or 9?'),
    s('All four signs. Which move undoes each of them?', 'minus|A minus|undo it with a plus|x − 8 = 15', 'div|Divided by|undo it with times|x ÷ 4 = 9', 'back|The right move|the same on both sides|x − 7 = 20: add 7'),
    s('Bigger numbers, a fraction of x, and stories.', 'story|Stories|say it with an x|x + 5 = 18', 'frac|A fraction of x|one slice, then all|3/4 x = 9', 'numline|More or less|which numbers work?|x > 4'),
    s('Stories with a trap, decimals, and two equations in a row.', 'compare|5 fewer? 3 times as many?|who has more?|x − 5 = 12', 'coin|Decimals|the same moves|x + 2.50 = 8.50', 'steps|First x, then y|one leads to the other|x + 4 = 10, y = 3x'),
  ],
  // ——— grade 7 ———
  twostep: [
    s('One move, then two. And you see by yourself if it is right.', 'back|One move|undo what was done to x|x − 7 = 5', 'steps|Two steps|undo the last one first|3x + 2 = 14', 'check|Is it right?|put it in, and see|3x − 4 = 11: is x = 5?'),
    s('A minus, parentheses, and numbers below zero.', 'minus|With a minus|undo it with a plus|4x − 2 = 10', 'brackets|Parentheses|share first, or open them|3(x + 2) = 12', 'below|Below zero|the sign belongs to it|−2x + 5 = 11'),
    s('Longer ones: put them in order first. And somebody made a mistake!', 'steps|Three steps|from the outside in|2(x − 3) + 5 = 17', 'frac|A fraction of x|make the x whole|2/3 x + 1 = 5', 'pencil|Find the mistake|which line is wrong?|3(x + 2) = 3x + 2?'),
    s('Now you find the equation yourself, and then you solve it.', 'taxi|Taxis and bills|paid once, or for each?|$4, then $2.50 a mile: $19', 'around|Rectangles|one x for all the sides|3 inches longer, 26 around', 'pencil|Find the mistake|three traps to look for|−3x = 12, so x = 4?'),
  ],
  numline: [
    s('The line goes on to the left of zero. Which number is it?', 'numline|On the line|how many steps to the left?|4 steps to the left: −4', 'flip|Opposites|as far, on the other side|−5 and 5', 'ruler|How far from zero?|no minus for a distance|a fish at −6: 6 feet deep'),
    s('Which one is greater? Look at the place, not at the digits.', 'compare|Greater or less|more to the right is greater|−3 > −7', 'steps|In order|from the left to the right|−8, −5, 3', 'frac|In between|parts of a step|−1 3/4'),
    s('How far apart, and somebody’s mistake.', 'apart|How far apart?|on two sides of zero: add|from −4 to 5: 9', 'back|There and back|the opposite of the opposite|−(−(−4)) = −4', 'pencil|Find the mistake|which line is wrong?|−8 > −3?'),
    s('Money that is owed, and a walk over zero.', 'coin|Money owed|less money, more debt|−6 dollars, or −2?', 'inout|Over zero|first to zero, then on|−3, and 8 warmer: 5', 'pencil|Find the mistake|which line is wrong?|from −4 to 6: 6 − 4?'),
  ],
  plane: [
    s('Every point has two numbers. First along, then up or down.', 'point|Which point is it?|two numbers, in order|4 to the right, 3 up: (4, 3)', 'arrows|The way there|left or right, up or down|(−5, 2)', 'grid|Quadrants|look at the two signs|(−3, 2): II'),
    s('Mirrors, axes, and how far it is.', 'flip|A mirror|one sign changes|(4, 3) and (4, −3)', 'line|On an axis|one of the numbers is zero|(4, 0)', 'segment|How far?|in a row, or in a column|from (−4, 2) to (5, 2): 9'),
    s('Rectangles on the plane, and somebody’s mistake.', 'square|The last corner|same row, same column|(−5, −2)', 'around|Around it|how long, how high?|2 · (8 + 5) = 26', 'pencil|Find the mistake|which line is wrong?|(2, 5): 2 up, 5 right?'),
    s('Now the point moves, and the plane is a map.', 'inside|Inside it|count the squares at once|8 · 5 = 40', 'story|A map|how much is one square?|7 squares of 100 yards', 'pencil|Find the mistake|which line is wrong?|x changes, or y?'),
  ],
  angles: [
    s('How far has the arm turned? And what is still missing?', 'around|What kind is it?|look at 90 and at 180|130°: obtuse', 'plus|What is missing?|to 90, or to 180 degrees|90 − 35 = 55', 'cross|Across|two lines cross|50° = 50°'),
    s('More than two angles, and what we call them.', 'line|Three on a line|all together 180 degrees|40 + 75 + 65', 'circle|Around a point|all together 360 degrees|100 + 120 + 140', 'story|Their names|complementary, supplementary|35° and 55°'),
    s('An x in an angle, three sides, and somebody’s mistake.', 'eqs|Find x|first the picture, then solve|2x + 10 + 70 = 180', 'tri|Do they close?|look at the two shorter ones|7, 4 and 2 inches', 'pencil|Find the mistake|which line is wrong?|complementary: 180 − 40?'),
    s('Two angles with an x, and how long a side can be.', 'fx|x in both|put all the x together|x + 3x = 180', 'ruler|The third side|how long can it be?|7 and 4: less than 11', 'pencil|Find the mistake|which line is wrong?|8 + 2 > 3, so yes?'),
  ],
  parallels: [
    s('Two parallel lines, one across. And three angles in a triangle.', 'down|In the same place|slide it down the line|65° = 65°', 'swap|The Z|its two corners are equal|55° = 55°', 'tri|The third angle|all three make 180 degrees|180 − 50 − 60 = 70'),
    s('All eight angles, and the one outside a triangle.', 'grid|All eight|one is enough for all|4 times 70°, 4 times 110°', 'out|The angle outside|two far angles together|50 + 70 = 120', 'compare|Can it be?|three angles make 180|60°, 50° and 80°?'),
    s('An x at the parallels, similar triangles, somebody’s mistake.', 'eqs|Find x|equal, or together 180?|2x + 15 = 65', 'scale|The same shape|two equal angles are enough|50° and 70° in both', 'pencil|Find the mistake|which line is wrong?|360 − 110 = 250?'),
    s('An x in a triangle, and lines that may be parallel or not.', 'tri|x in a triangle|all together 180 degrees|x + 2x + 3x = 180', 'para|Are they parallel?|the angles tell us|60° above, 54° below', 'pencil|Find the mistake|which line is wrong?|a Z: 180 − 55?'),
  ],
  scaledraw: [
    s('Small on paper, big in real life. How long is it really?', 'height|How long is it?|from paper to real|4 in, 1 in = 5 ft: 20 ft', 'story|A map|how many miles is it?|4 in, 1 in = 20 miles: 80', 'scale|The factor|how many times as long?|6 ÷ 3 = 2'),
    s('Find the scale, and the side that is missing.', 'ruler|Find the scale|1 inch is how many feet?|20 ÷ 4 = 5', 'compare|Bigger or smaller|more than 1, or less than 1|factor 0.5: smaller', 'segment|A missing side|times the same factor|1 · 3 = 3'),
    s('What does the area do? And somebody’s mistake.', 'inside|The area|factor times factor|3 · 3 = 9 times', 'swap|Another scale|first the real length|12 m ÷ 4 = 3 cm', 'pencil|Find the mistake|which line is wrong?|40 ft · 5 = 200 in?'),
    s('Fences, models, and half inches.', 'around|Around a garden|first the real sides|2 · (50 + 20) = 140', 'share|Models|so many times as long|15 cm · 20 = 3 m', 'pencil|Find the mistake|which line is wrong?|area: 4 times?'),
  ],
  moves: [
    s('Where does a point go? And which move was it?', 'arrows|Slide|left, right, up, down|6 right, 4 down', 'flip|Mirror|one sign changes|(2, 1) → (−2, 1)', 'story|Which move?|look at the way it looks|a slide, a mirror, a turn'),
    s('Turns, a dilation, and what stays as it was.', 'around|Turn|around the origin|180°: both signs change', 'scale|Grow|times the factor|2 · (3, 1) = (6, 2)', 'compare|What stays?|the sides, or the angles|a dilation: the angles'),
    s('The way back, rules, and somebody’s mistake.', 'back|The way back|undo the slide|(1, −3) → (−5, 1)', 'fx|Rules|for every point at once|(x, y) → (x + 6, y − 4)', 'pencil|Find the mistake|which line is wrong?|over the x-axis: (−3, 5)?'),
    s('Two moves, sides and angles.', 'two|Two moves|one after the other|mirror it, then slide it', 'ruler|Sides and angles|what does a dilation do?|5 inches, factor 2: 10', 'pencil|Find the mistake|which line is wrong?|factor 2: (3 + 2, 5 + 2)?'),
  ],
  gcflcm: [
    s('What goes into a number, and what comes after it?', 'rows|Factors|nothing is left over|3 · 4 = 12', 'steps|Multiples|again and again|6, 12, 18, 24', 'one|Prime numbers|only 1 and itself|2, 3, 5, 7, 11'),
    s('The greatest in both lists, and where two meet.', 'top|The GCF|the greatest in both lists|18 and 24: 6', 'arrows|The LCM|the first place for both|4 and 6: 12', 'tree|Prime factors|split it down to the primes|36 = 2² · 3²'),
    s('Out of the primes, in stories, out of a sum.', 'venn|Two circles|the middle, or all of it|12 and 18: 6 and 36', 'story|Stories|share, or meet again|bus A, bus B: 12 minutes', 'brackets|Pull it out|a factor out of a sum|18 + 24 = 6 · (3 + 4)'),
    s('Which of the two? And somebody made a mistake.', 'compare|GCF or LCM?|shared, or again and again|packs of 10, packs of 8', 'frac|Simplest form|divide by the GCF|18/24 = 3/4', 'pencil|Find the mistake|which line is wrong?|LCM of 4 and 6: 24?'),
  ],
  powers: [
    s('The same number, again and again, written short.', 'pencil|Write it short|count how many times|2 · 2 · 2 · 2 · 2 = 2⁵', 'num|What it makes|one after another|3⁴ = 81', 'square|Squared|rows of the same length|6² = 36'),
    s('Cubes, tens, and what comes first.', 'cube|Cubed|layer on layer|3³ = 27', 'zero|Powers of 10|every 10 gives a zero|10⁴ = 10,000', 'steps|What comes first?|the power, then times|5 + 2 · 3² = 23'),
    s('Parentheses, an x, and somebody’s mistake.', 'brackets|Parentheses|before everything|(2 + 3)² − 4 = 21', 'back|The way back|from the square to its side|?² = 49', 'pencil|Find the mistake|which line is wrong?|5³ = 5 · 3?'),
    s('Doubling, fractions, and long sums.', 'story|Doubling|a fold makes twice as many|2⁵ = 32 layers', 'frac|Fractions|the top and the bottom|(1/2)³ = 1/8', 'pencil|Find the mistake|which line is wrong?|2 · 5² = 10²?'),
  ],
  scinot: [
    s('One base: add or subtract. And big numbers, short.', 'times|Times|add the exponents|2³ · 2⁴ = 2⁷', 'div|Divided|subtract the exponents|3⁵ ÷ 3² = 3³', 'many|Big numbers|the point hops to the left|340,000 = 3.4 · 10⁵'),
    s('Exponents below zero, and very small numbers.', 'below|Below zero|a minus makes a fraction|2⁻³ = 1/8', 'low|Small numbers|the point hops to the right|0.00052 = 5.2 · 10⁻⁴', 'back|The way back|write the whole number|3.4 · 10⁴ = 34,000'),
    s('Calculate with them, and find somebody’s mistake.', 'swap|Calculate|numbers first, then powers|(3 · 10⁴) · (2 · 10³)', 'compare|Which is greater?|look at the exponent first|2 · 10⁶ > 9 · 10⁴', 'pencil|Find the mistake|which line is wrong?|2³ · 2⁴ = 2¹²?'),
    s('How many times as many? And plus.', 'scale|How many times?|divide the two numbers|6 · 10⁶ ÷ 3 · 10⁴ = 200', 'plus|Plus|first the same power|3 · 10⁵ + 2 · 10⁴', 'pencil|Find the mistake|which line is wrong?|3⁻² = −9?'),
  ],
  scatter: [
    s('Two numbers make a point. Which way do they go?', 'point|Read a point|right, then up|(6, 70)', 'graph|Up or down?|or neither of them|positive, negative, none', 'apart|The one far away|not in any group|an outlier'),
    s('A line through the cloud, and what it says.', 'line|The best line|through the middle|line A, B or C?', 'slope|The slope|one step to the right|y = 7x + 25: 7 more', 'table|A table|which number is missing?|24 + 16 = 40'),
    s('Predict with the line, and percents of a row.', 'predict|Predict|put the x in|7 · 8 + 25 = 81', 'eqs|The equation|where it starts, how steep|y = 7x + 25', 'table|Percents of a row|is there an association?|24 of 40 = 60%'),
    s('How far off, and why two things go together.', 'ruler|How far off?|the line, and the real one|70 − 67 = 3', 'compare|Or because?|together is not because|ice cream and sunburns', 'pencil|Find the mistake|which line is wrong?|7 + 25 = 32, 32 · 4?'),
  ],
  samples: [
    s('Who is asked, and what share is it?', 'count|All, or a few?|population and sample|20 of 100 children', 'pie|The share|divide, then percent|7 of 20 = 35%', 'bars|Two groups|which one has more?|the medians: 7 and 12'),
    s('A fair sample, and an estimate for everyone.', 'dice|Is it fair?|the same chance for all|picked by lot', 'scale|For everyone|the same share of all|35% of 400 = 140', 'many|Big or small?|bigger is closer|50 children, not 10'),
    s('Many samples, and how different two groups are.', 'mid|The best estimate|the mean of the samples|40%, 55%, 46%: 47%', 'inside|Two box plots|how long are the boxes?|4 and 5 long', 'apart|Is it much?|in mean distances|8 ÷ 2 = 4 times'),
    s('Fish in a pond, and somebody’s mistake.', 'back|Fish in a pond|marked, and caught again|5 of 25 have a mark', 'check|What can we say?|about, never exactly|about 40% of all 800', 'pencil|Find the mistake|which line is wrong?|0.45 · 20, or 0.45 · 300?'),
  ],
  data: [
    s('Many answers to one question, and a dot for each.', 'count|One or many?|who can answer otherwise?|How tall are they?', 'dots|Dot plot|count the dots over a number|over 3: 4 children', 'ruler|The range|the greatest minus the least|15 − 3 = 12'),
    s('The middle, the mean, and numbers in groups.', 'mid|The median|first in order|3, 5, 8, 9, 12: 8', 'share|The mean|put together, then shared|(2 + 5 + 8) ÷ 3 = 5', 'bars|Histogram|how high is the bar?|10–19 minutes: 7'),
    s('Two in the middle, distances, and box plots.', 'two|Two in the middle|halfway between them|7 and 9: 8', 'apart|How far apart?|the mean distance|10 ÷ 5 = 2', 'inside|Box plot|four parts, one quarter each|in the box: 50%'),
    s('A number is missing, and somebody made a mistake.', 'back|One is missing|all together first|4 · 6 = 24, 24 − 17 = 7', 'compare|Mean or median?|when one is far away|5, 6, 7, 8, 60', 'pencil|Find the mistake|which line is wrong?|9, 2, 5: the median is 2?'),
  ],
  percents: [
    s('A percent is one of a hundred. How many are green?', 'grid|Out of 100|count the green squares|35 of 100: 35%', 'compare|Three names|percent, fraction, decimal|35% = 35/100 = 0.35', 'bar|A part|first 10%, then count|30% of 40 = 12'),
    s('From a fraction to a percent, and the other way around.', 'frac|From a fraction|make it out of 100|3/4 = 75/100 = 75%', 'segment|What percent is it?|the part over the whole|12 of 40: 30%', 'scale|Which is the most?|make them all percents|3/5, 0.55 or 58%?'),
    s('Now the whole is missing. And scores, and what is left.', 'back|Back to the whole|first 10%, then 100%|18 is 30% of 60', 'check|Scores|out of 100|18 of 25: 72%', 'pencil|Find the mistake|which line is wrong?|7% = 0.7?'),
    s('Always ask: a percent of what? Then nothing can happen.', 'steps|One after the other|the part is the new whole|20% of 50% of 200 = 20', 'compare|Which is more?|look at the wholes|20% of 80, or 30% of 40?', 'pencil|Find the mistake|which line is wrong?|0.3 · 18 = 5.4?'),
  ],
  pchange: [
    s('Something goes away, or comes on top. How many dollars?', 'coin|A sale|take the discount off|$40, 25% off: $30', 'bill|Tips|a part of the bill|20% of $50 = $10', 'high|Prices go up|the old one, and more|$60 + 50% = $90'),
    s('How many percent more is it? And how does money grow?', 'compare|More or less|the change over the old one|40 → 50: 25% more', 'bill|Tip and tax|both of the food|$60 + 20% + 5% = $75', 'coins|Interest|every year the same|$200, 5%, 3 years: $30'),
    s('Now you go back to the price before. And guesses!', 'back|Before the sale|the old price is 100%|$32 after 20% off: $40', 'target|How far off?|over the real number|60, really 80: 25% off', 'pencil|Find the mistake|which line is wrong?|10 ÷ 50 = 20%?'),
    s('One after the other: every percent has its own whole.', 'steps|Two sales|the second of the new price|$100, −20%, −10%: $72', 'scale|The better deal|dollars, or percents?|20% off, or $10 off?', 'pencil|Find the mistake|which line is wrong?|+50%, then −50%: the same?'),
  ],
  boxes: [
    s('How many cubes fit in a box? Count a layer, then the layers.', 'cube|Little cubes|rows, layers, all of it|3 layers of 12: 36', 'product|The volume|long times wide times high|V = 5 · 3 · 2 = 30', 'square|One face|how big is the top?|5 by 3: 15'),
    s('Now you open the box, and you pour water into tanks.', 'net|Nets|six faces, two and two alike|2 · 15 + 2 · 10 + 2 · 6', 'height|How high?|divide by the bottom|60 ÷ 15 = 4', 'story|Volume or surface?|fill it, or cover it?|sand, or paper?'),
    s('Sides with a fraction, tents, and pyramids.', 'half|Halves|multiply just the same|2 1/2 · 2 = 5', 'pyramid|Tents, pyramids|a triangle is half|36 + 4 · 15 = 96', 'pencil|Find the mistake|which line is wrong?|only three faces?'),
    s('Look twice: which faces are there, and what fits in?', 'net|No lid|only five faces|52 − 12 = 40', 'cube|Boxes in a box|along every side|12 ÷ 3 = 4 in a row', 'height|Pools|only the water counts|8 · 5 · 3 = 120'),
  ],
  prisms: [
    s('Find the base first. Then it is the base times the height.', 'tri|The base|two faces, just the same|a tent: the triangle', 'product|Base times height|layers, up to the top|V = 12 · 5 = 60', 'cross|A cut|flat or upright?|a pyramid: a triangle'),
    s('Other bases, all the sides, and back to the height.', 'trap|Trapezoids|add, times, and half|(7 + 4) · 4 ÷ 2', 'around|All the sides|one long rectangle|P · h = 12 · 5', 'back|Back to h|divide by the base|60 ÷ 12 = 5'),
    s('Two parts, all the faces, and somebody’s mistake.', 'steps|Two parts|a box, and a roof|192 + 72 = 264', 'net|Surface area|the sides and two bases|SA = P · h + 2 · B', 'pencil|Find the mistake|which line is wrong?|B = 6 · 4 = 24?'),
    s('Pools, steps and tents: where is the base now?', 'height|Pools|deeper at one end|(3 + 7) · 12 ÷ 2', 'steps|Steps and tents|count only what is there|a tent without a floor', 'scale|Twice as long|how much more fits in?|2 · 2 · 2 = 8 times'),
  ],
  circles: [
    s('The radius, the diameter, and a number called pi.', 'check|Radius and diameter|one is twice the other|r = 5, d = 10', 'around|Around it|pi times the diameter|C = 3.14 · 10', 'taxi|Around, or inside?|a fence, or paint?|a ribbon around a cake'),
    s('Around a circle, and inside it. Look: is it r or d?', 'around|Around it|also from the radius|C = 2 · π · r', 'check|Inside it|pi times r times r|A = 3.14 · 5 · 5', 'pencil|With pi|the number in front of it|A = 25π'),
    s('Back from the edge to the radius, and parts of a circle.', 'back|Back to r|divide by pi first|C = 31.4, so d = 10', 'frac|Halves and quarters|count the straight sides too|half: 15.7 + 10', 'pencil|Find the mistake|which line is wrong?|A = 3.14 · 10 · 10?'),
    s('Rings, wheels and pizzas: think before you count.', 'around|Rings|the big one without the small one|25π − 9π = 16π', 'taxi|Wheels|once around, and again|100 turns of a wheel', 'steps|Twice as wide|how much bigger inside?|2 · 2 = 4 times'),
  ],
  simplify: [
    s('Which terms go together? Then count them.', 'check|Like terms|the same letter, or none|3x and 5x', 'plus|Put together|x’s with x’s|3x + 2 + 2x + 4', 'brackets|Parentheses|times everything inside|3(x + 2)'),
    s('Now with a minus. The sign belongs to its term!', 'minus|With a minus|take the sign along|5x + 2 − 3x − 6', 'brackets|A minus in front|every sign inside turns|−2(x − 3)', 'check|The same, or not?|put a number in, and see|3x + 2 and 5x'),
    s('Longer ones, and back to parentheses again.', 'steps|Parentheses first|then like terms|6x − 2(x + 3)', 'back|Factoring|a sum becomes a product|6x + 9 = 3(2x + 3)', 'frac|Fractions of x|equal parts of the same x|1/2 x + 3/4 x'),
    s('Prices, shapes, and somebody’s mistake.', 'taxi|Percents|up or down, in one step|p + 20% = 1.2p', 'around|Around a shape|add up all the sides|2(2x + x + 3)', 'pencil|Find the mistake|three traps to look for|7x − (2x − 3) = 5x − 3?'),
  ],
  twoineq: [
    s('Many numbers work, not only one. Which ones?', 'check|Does it work?|put it in, and see|2x + 3 > 9: is x = 4 in?', 'line|On the line|empty ring or full ring?|x ≥ 3', 'back|One step|the same moves as before|x + 3 > 7'),
    s('Now a minus in front of x. What happens to the sign?', 'minus|The sign turns|÷ by a negative number|−2x > 6 → x < −3', 'steps|Two steps|undo the last one first|3x − 4 ≥ 8', 'pencil|A small story|paid once, or for each?|$6, then $4 a ride: $30 at most'),
    s('Parentheses, fractions, and words like at least.', 'brackets|Parentheses|share first, or open them|3(x + 2) ≤ 12', 'frac|A fraction of x|make the x whole|1/2 x + 3 > 7', 'pencil|Find the mistake|which line is wrong?|−3x > 12, so x > −4?'),
    s('You find the inequality yourself. And then: round up, or down?', 'taxi|At least, at most|what does the number mean?|7.3 boxes? Then 8', 'minus|A minus before parentheses|it belongs to everything inside|20 − 3(x + 2) < 5', 'pencil|Find the mistake|three traps to look for|−3x > 12, so x > −4?'),
  ],
  pythagoras: [
    s('Squares and roots first: the theorem is made of them.', 'square|Squares|how many little squares?|6 × 6 = 36', 'root|Square roots|which number times itself?|√36 = 6', 'plus|a² + b²|add the two squares|36 + 64 = 100'),
    s('Now you find the longest side, from the two legs.', 'tri|The hypotenuse|the side across the corner|√(576 + 100) = 26', 'plus|a² + b²|with longer legs|24² + 10² = 676', 'root|Square roots|of bigger squares|√169 = 13'),
    s('Find any side, and tell if a triangle has a right angle.', 'tri|The hypotenuse|from the two legs|legs 30 and 16', 'back|A missing leg|this time you take away|34² − 30² = 256', 'check|Right, or not?|do the squares add up?|sides 16, 30 and 34'),
    s('All of it, with ladders on walls and points on a grid.', 'ladder|Ladders|how high does it reach?|51 ft long, 45 ft away', 'grid|Points on a grid|how far apart are they?|√(6² + 8²) = 10', 'tri|Legs, right angles|the hard ones, mixed|51² − 45² = 576'),
  ],
  functions: [
    s('A function is a machine: a number goes in, one comes out.', 'fx|Put a number in|and work out f(x)|f(x) = 3x + 3, f(1) = ?', 'table|Fill the table|find the missing output|3, 6, 9, 12, ?', 'steps|Watch the steps|the outputs grow evenly|+ 3, + 3, + 3'),
    s('Is it a function? And you read the answer off a graph.', 'arrows|Function, or not|one output for each input|4 → 9, 2 → 8, 1 → 7', 'graph|Read the graph|go up from x to the graph|f(1) = 4', 'fx|Below zero|put a negative number in|f(−2) = 3 · (−2) + 1'),
    s('Lines: how fast they climb, and where they cross the y-axis.', 'line|Linear, or not|is it a straight line?|straight, or curved', 'slope|The slope|how much f(x) changes|−3, 0, 3, 6: + 3 each time', 'yaxis|Crossing the y-axis|what is f(0)?|f(x) = 3x − 3, f(0) = −3'),
    s('Everything, and you find the rule by yourself.', 'rule|The rule|which one makes the table?|4, 8, 12, 16: 4x + 4', 'slope|The slope|read it from the table|−3, 0, 3, 6: + 3 each time', 'arrows|Function, or not|two outputs for one input?|4 → 9, 4 → 7'),
  ],
  systems: [
    s('Start here. Two lines, one crossing: look, read and check.', 'cross|Read the crossing|see where the two lines meet|y = 2x + 1 and y = −x + 7', 'target|Check a point|is it on both of the lines?|(2, 5): yes or no?', 'count|How many solutions|one, none, or no end of them|cross, never meet, or one line'),
    s('The graph still helps you, and now you work out x by yourself.', 'swap|Substitution|put one equation in the other|3x − 4 = x + 2', 'count|Count on the graph|cross, side by side, the same|y = 2x + 1 and y = 2x − 3', 'target|Check a point|try it in both equations|(1, 4) in y = x + 3 and y = 4x'),
    s('No graph to lean on: solve it in two ways, and count the solutions from the equations.', 'swap|Substitution|find x first, then find y|x = 3, so y = 2 · 3 − 1 = 5', 'elim|Elimination|take one from the other|(x + y = 9) + (x − y = 1)', 'eqs|Count, no graph|look at the slopes and starts|y = x + 2 and 2y = 2x + 4'),
    s('All of it in one test: stories from real life, and answers that can be below zero.', 'story|Stories|when are two plans equal?|$30 + $4 a month, or $10 + $8', 'below|Below zero|x and y can be negative|(−3, −2)', 'all|All the ways, mixed|you choose how to solve it|2x + y = 1 and x − y = 5'),
  ],
  lines: [
    s('Points and lines: where a line starts, and how fast it climbs.', 'point|Read a point|how far right, how far up?|(4, 5)', 'yaxis|b and m|the start, and the slope|y = 3x + 5', 'pencil|Draw in steps|1 to the right, then m up|y = 3x + 3'),
    s('Tables, tickets and a taxi: lines in real life.', 'table|From a table|find m from x and y|5, 8, 11, 14: m = 3', 'taxi|A taxi ride|to get in, then every mile|y = 2x + 4', 'fx|Find y for an x|put x in the equation|y = 3x + 5, x = 4'),
    s('Fractions as slopes, steeper lines, points on the line or off it.', 'steep|Which is steeper?|look at the two slopes|m = 3, or m = 2', 'target|On the line?|put the point in|(1, 6) on y = 2x + 4', 'frac|From two points|the slope can be a fraction|(1, 9) and (5, 25)'),
    s('Everything, with flat lines and lines that go down.', 'flat|Flat lines|the same y for every x|y = 5', 'down|Going down|the slope is below zero|y = −2x + 10', 'frac|Fraction slopes|from two points|m = 1/4'),
  ],
  volume: [
    s('The base first, then the whole cylinder.', 'circle|The base|the area of a circle|r = 7: 49π', 'cyl|Cylinders|the base times the height|V = π · r² · h', 'cone|A cone is a third|same base, same height|126π ÷ 3 = 42π'),
    s('Cones and cubes too, and a diameter that you cut in half.', 'cyl|The diameter|half of it is the radius|d = 12, so r = 6', 'cone|Cones|a third of the cylinder|V = π · r² · h ÷ 3', 'cube|Cubes|edge times edge times edge|7 × 7 × 7 = 343'),
    s('Spheres, pyramids and frustums, and you find the height.', 'sphere|Spheres|only the radius matters|V = 4/3 · π · r³', 'pyramid|Pyramids, frustums|on any base, whole or cut|V = B · h ÷ 3', 'height|Find the height|when you know the volume|864π ÷ 36π = 24'),
    s('Frustums and their slants, stories, and bigger numbers.', 'frustum|Frustums|a cone or a pyramid, cut|R = 8, r = 4, h = 6', 'tri|The slant|Pythagoras helps you|√(5² + 12²) = 13', 'story|Stories|how much water fits?|a paper cup, r = 6, h = 18'),
  ],
  areas: [
    s('Open the solids flat, then add up their faces.', 'net|Nets|which solid is it, opened?|a cube, a cone, a pyramid?', 'cube|Cubes|six faces, all the same|6 × 5² = 150', 'cyl|A cylinder’s side|unrolled, it is a rectangle|A = 2 · π · r · h'),
    s('Whole cylinders now, and spheres.', 'cyl|Whole cylinders|the side and both circles|A = 2πrh + 2πr²', 'sphere|Spheres|as much as four circles|A = 4 · π · r²', 'net|Nets and cubes|to warm up|6 × 7² = 294'),
    s('Cones and pyramids: here you need the slanted height.', 'cone|Cones|the side, then the circle|A = πrs + πr²', 'pyramid|Pyramids|the base and four triangles|a = 24, s = 13', 'cyl|Cylinders, spheres|their whole area|A = 4 · π · r²'),
    s('Pythagoras first, then the area. Backwards too, and stories.', 'tri|Pythagoras first|find the slanted height|√(9² + 12²) = 15', 'back|Backwards|from the area to the edge|6 · a² = 1350, a = 15', 'gift|Stories|how much paper covers it?|a gift box, 16 cm an edge'),
  ],
  intervals: [
    s('Is a number in it, or out of it? Look well at the ends.', 'inout|In or out|is the number inside?|9 in [6, 13)', 'segment|Read the picture|and pick its interval|[6, 13)', 'brackets|At the ends|[ keeps the end, ( does not|13 in [6, 13): no'),
    s('From a picture to a rule, and back to an interval.', 'leq|Rules|say it with ≤ and <|6 ≤ x ≤ 9', 'brackets|Names|pick the right brackets|[6, 9], or (6, 9)', 'num|Whole numbers|how many are inside?|[6, 9] has 4'),
    s('Some never end, and some start below zero.', 'infinity|Infinity|no end on one side|(2, ∞)', 'ruler|How long|from one end to the other|[12, 15] is 3 long', 'num|Whole numbers|how many are inside?|[12, 15] has 4'),
    s('Everything, and stories from real life.', 'story|Stories|which interval says it?|6 years old or more: [6, ∞)', 'num|The greatest|whole number that is inside|[6, 9]: it is 9', 'infinity|Names, infinity|all the kinds of ends|(−∞, 2]'),
  ],
  unions: [
    s('Two intervals: what is in both, and what is in one of them.', 'venn|In both|is it in A, and in B?|7 in A ∩ B', 'union|In one of them|is it in A, or in B?|7 in A ∪ B', 'segment|What they share|where one lies over the other|(3, 10] ∩ [2, 7]'),
    s('Two signs: ∩ is what they share, ∪ is all of it together.', 'venn|∩, what they share|only where both of them are|(0, 7] ∩ [−1, 4]', 'union|∪, all together|what is in one or the other|(0, 7] ∪ [−1, 4]', 'inside|One in the other|the small one in the big one|(0, 3] and [−1, 6]'),
    s('Some are far apart. Then you count the whole numbers.', 'apart|Far apart|they share nothing at all|A ∩ B = ∅', 'union|Two pieces|you write them with ∪|[−1, 1] ∪ (3, 6]', 'num|Whole numbers|how many do they share?|(0, 3] has 3'),
    s('Infinity, all of it mixed, and stories.', 'infinity|Infinity|one of them never ends|[−1, 2] ∩ [0, ∞)', 'apart|Far apart|nothing shared, two pieces|A ∩ B = ∅', 'story|Stories|milk and juice in one fridge|[2, 8] ∩ [5, 12]'),
  ],
  inequal: [
    s('At least, at most: from words to signs, and is it right?', 'leq|Words into signs|at least, at most, more than|at most 7: x ≤ 7', 'check|Is it right?|put the number in, and see|3x + 1 ≤ 16, x = 5', 'segment|The answer, drawn|pick its interval|x ≤ 5: (−∞, 5]'),
    s('You solve it on the balance, one move at a time.', 'balance|Take away|the same from both sides|3x + 1 ≤ 16', 'div|Share|divide both sides|3x ≤ 15, so x ≤ 5', 'steps|All the way|both moves, by yourself|3x + 1 ≤ 16'),
    s('The answer is an interval, and a minus turns the sign around.', 'flip|The sign turns|divide by a minus: ≤ is now ≥|−2x ≤ −12, so x ≥ 6', 'segment|As an interval|where are all the answers?|[6, ∞)', 'steps|Solve it|two moves|3x + 1 ≤ 16'),
    s('A minus, whole numbers, and stories.', 'flip|With a minus|solve it all the way|−4x + 4 ≤ −20', 'num|Whole numbers|the smallest one that fits|x ≥ 6: it is 6', 'story|Stories|how many books are safe?|4x + 8 < 24'),
  ],
  radicals: [
    s('Roots of squares, roots between two numbers, and like roots.', 'root|Roots of squares|which number times itself?|√36 = 6', 'between|Between two|which two whole numbers?|√43: 6 and 7', 'like|Like roots|put them together|3√2 + 2√2 = 5√2'),
    s('You take a number out of the root, or put it back in.', 'out|Taking out|look for a square inside|√45 = 3√5', 'into|Putting in|square it first|3√5 = √45', 'compare|Which is bigger?|put it all under the root|3√6, or 2√7'),
    s('Times, divided by, and no root left on the bottom.', 'times|Times, divided by|both under one root|√20 · √45 = 30', 'like|Make them like|take out first, then add|√32 + √18 = 7√2', 'below0|No root below|times the root, up and down|25/√5 = 5√5'),
    s('All of it, with bigger numbers and the other half.', 'below0|The other half|the same, with + for −|1/(√6 − 1)', 'compare|Which is bigger?|with bigger numbers|5√2, or 4√3', 'like|Make them like|take out first, then add|√32 + √18 = 7√2'),
  ],
  quadratic: [
    s('The first equations with x², and is a number an answer?', 'square|x² is a number|two answers: + and −|x² = 25', 'check|Check an answer|put it in: is it 0?|x² − 5x + 6 = 0, x = 3', 'product|x in both terms|take x out in front|x² − 4x = 0'),
    s('When a product is 0, one of its parts is 0.', 'product|A product is 0|x is 0, or the bracket is|x(x − 4) = 0', 'two|The two numbers|they add up, they multiply|x² − 5x + 6 = 0', 'square|x² is a number|to warm up|x² = 25'),
    s('Δ says how many answers there are, the formula finds them.', 'delta|Δ|work out b² − 4ac|2x² − x − 1 = 0', 'rule|The formula|it works every time|x = (−b ± √Δ) / 2a', 'count|How many answers|two, one or none|x² + 6x + 9 = 0'),
    s('Two answers, one or none, and the formula for all of them.', 'rule|The formula|with fractions too|x = 1, or x = −1/2', 'count|How many answers|look at Δ|Δ > 0, Δ = 0, Δ < 0', 'square|Perfect squares|only one answer|x² − 6x + 9 = 0'),
  ],
  algfrac: [
    s('Letters on the bottom: never a 0 there.', 'zero|Never 0 below|which x makes no sense?|(x + 5) / (x − 4)', 'plus|The same bottom|you only add the tops|4/x + 4/x = 8/x', 'simp|Simplify|two squares make two brackets|(x² − 16) / (x − 4)'),
    s('Make them simpler: cut what is on the top and on the bottom.', 'simp|Simplify|cut the same bracket|(x² − 16) / (x − 4)', 'factor|A common factor|take it out, then cut|(2x + 10) / (7x + 35)', 'fx|The value at x|put a number for x|2/x + 10/x, x = 4'),
    s('Other bottoms, times, and divided by.', 'plus|Other bottoms|make them the same first|2/x + 5/(4x)', 'times|Times|cut first, then multiply|(x + 6)/(x − 6) · (x − 6)/x', 'div|Divided by|turn the second one over|10/x ÷ 9/x²'),
    s('All of them, in any order.', 'plus|Other bottoms|make them the same first|2/x + 5/(4x)', 'div|Times, divided by|cut, or turn it over|10/x ÷ 9/x²', 'zero|Never 0 below|which x makes no sense?|(x + 5) / (x − 5)'),
  ],
  factoring: [
    s('What goes into both terms? You take it out in front.', 'factor|The common factor|the biggest number in both|4x + 12: it is 4', 'product|As a product|write it in front|4(x + 3)', 'out|Take x out|x is in both terms|x² + 3x = x(x + 3)'),
    s('Two squares, and a perfect square.', 'squares|Two squares|one with −, the other with +|x² − 16 = (x − 4)(x + 4)', 'square|A perfect square|the same bracket, twice|x² + 6x + 9 = (x + 3)²', 'factor|The common factor|a number, or x|4x + 12 = 4(x + 3)'),
    s('Find the two numbers: they add up, and they multiply.', 'two|The two numbers|add to 11, multiply to 30|5 and 6', 'product|Two brackets|with those two numbers|(x + 5)(x + 6)', 'squares|Squares|bigger ones|x² − 36'),
    s('All of them mixed, with bigger numbers.', 'two|Two brackets|you find the numbers|x² + 11x + 30', 'square|Perfect squares|you see them at once|x² + 10x + 25', 'factor|Squares, factors|which way is it?|x² − 36, or 6x + 24'),
  ],
  formulas: [
    s('A sum, squared: there is always something in the middle.', 'square|A sum, squared|write it without brackets|(x + 3)²', 'check|Which one is right?|pick the true formula|(a − b)² = a² − 2ab + b²', 'mid|The middle|find the missing number|(x − 4)² = x² − ?x + 16'),
    s('The three formulas, one after the other.', 'square|A sum, squared|the middle has a plus|(x + 3)²', 'minus|A difference|the middle has a minus|(x − 4)²', 'squares|Minus times plus|the middle goes away|(x − 4)(x + 4)'),
    s('Bigger numbers, and brackets with two different numbers.', 'product|Two brackets|each one times each one|(x + 5)(x + 6)', 'minus|A difference|with bigger numbers|(x − 6)²', 'check|Which one is right?|pick the true formula|(a − b)² = a² − 2ab + b²'),
    s('All of them, quickly, and the value at x.', 'fx|The value at x|put the number in|x² + 17x + 72, x = 5', 'product|Two brackets|each one times each one|(x + 5)(x + 6)', 'mid|The middle|find the missing number|(x − 6)² = x² − ?x + 36'),
  ],
  liketerms: [
    s('Which terms go together? You add them, and take them away.', 'like|Like terms|the same letter, the same power|6x and 7x', 'plus|Add|how many x in all?|4x + 4x = 8x', 'minus|Take away|how many x are left?|7x − 3x = 4x'),
    s('x terms with x terms, numbers with numbers.', 'mix|x terms, numbers|each kind by itself|3x + 1 + 3x + 5', 'two|Two letters|x with x, y with y|2x + 2y + x + 3y', 'plus|Add, take away|to warm up|7x − 3x = 4x'),
    s('Times, x times x, and a bracket to open.', 'times|Times a number|multiply the numbers|4 · 5x = 20x', 'square|x times x|it makes x²|3x · 4x = 12x²', 'product|Open a bracket|times every term inside|5(x + 5)'),
    s('Brackets, two letters, and the value at x.', 'product|Open a bracket|times every term inside|5(x + 5) = 5x + 25', 'square|x times x|it makes x²|3x · 4x = 12x²', 'fx|The value at x|make it shorter first|5x + 8 + 2x + 9, x = 6'),
  ],
  // ——— grades 6, 7, 11 ———
  ratios: [
    s('Read a ratio, fill a ratio table, find what is missing.', 'dots|Read a ratio|how many blue, how many green?|blue to green, 1 : 5', 'table|Ratio tables|every column is times 2, 3 …|5, 10, 15', 'scale|The missing number|both sides times the same|1 : 5 = ? : 15'),
    s('Equal ratios, and one part of the whole.', 'compare|Equal, or not|is it times the same number?|2 : 6 and 10 : 30', 'pie|Part of the whole|the blue ones, out of all|2 : 6, so 2/8 are blue', 'scale|The missing number|with bigger numbers|2 : 8 = ? : 48'),
    s('The simplest form, and how much for only one.', 'simp|The simplest form|divide both by the same|8 : 28 = 2 : 7', 'one|For only one|how much does 1 cost?|4 cost $16, so 1 costs $4', 'table|Tables, parts|all of it with bigger numbers|8, 16, 24, ?'),
    s('Share a total in a ratio, and go both ways.', 'share|Share a total|how many of them are blue?|1 : 5, and 48 in all', 'one|For only one|divide to find it|$24 ÷ 4 = $6', 'simp|The simplest form|with bigger numbers|16 : 56 = 2 : 7'),
  ],
  shapes: [
    s('Rectangles: the little squares inside, and the way around.', 'square|The area|one side times the other|6 × 6 = 36', 'around|All the way around|add up the four sides|4 + 3 + 4 + 3 = 14', 'ruler|The missing side|when you know the area|6 × ? = 36'),
    s('Slanted shapes and triangles: here you need the height.', 'para|Parallelograms|a side times its height|8 × 3 = 24', 'tri|Triangles|half of a parallelogram|4 × 3 ÷ 2 = 6', 'around|All the way around|add up the sides|13 + 14 + 15 = 42'),
    s('Trapezoids, and why two of them make a parallelogram.', 'trap|Trapezoids|add the bases, then half|(14 + 6) × 3 ÷ 2 = 30', 'twin|The formula|two twins, side by side|(B + b) · h ÷ 2', 'ruler|The missing side|when you know the area|8 × ? = 64'),
    s('All the shapes, and the circle as an extra: grade 7 takes it step by step.', 'around0|Around a circle|2 times 3.14 times r|r = 6: about 37.68', 'circle|Inside a circle|3.14 times r times r|r = 6: about 113.04', 'trap|All the others|which formula is it?|trapezoids, parallelograms'),
  ],
  proportions: [
    s('y is always k times x. Find k, then the missing y.', 'kk|Find k|divide y by x|x = 2, y = 8: k = 4', 'table|The missing y|x times k|k = 4, x = 5: y = 20', 'check|Look at each column|k is the same in all of them|4/1 = 8/2 = 12/3'),
    s('Missing x, missing y, and is it proportional at all?', 'table|The missing x|divide y by k|54 ÷ 6 = 9', 'check|Proportional?|is y ÷ x always the same?|4/1, 8/2, 12/3', 'kk|Find k|divide y by x|12 ÷ 2 = 6'),
    s('k from a graph, an equation, and a proportion to solve.', 'graph|k from a graph|read one point of the line|(1, 6): k = 6', 'rule|The equation|which one fits the table?|y = 6x', 'scale|Solve it|top and bottom, the same way|4/6 = 8/?'),
    s('Everything, with stories.', 'taxi|How many for one?|miles in one hour|24 ÷ 4 = 6', 'scale|Solve it|top and bottom, the same way|4/6 = 12/?', 'rule|The equation|which one fits the table?|y = 6x'),
  ],
  probability: [
    s('A jar of balls, a die, and how likely something is.', 'jar|A jar of balls|how many, out of all of them|2 red out of 3: 2/3', 'likely|How likely?|from impossible to certain|2 out of 4: even', 'dice|A die|one side out of six|P(a 6) = 1/6'),
    s('Not this one, or one of two.', 'not|Not|count all the others|P(not red) = 6/8', 'or|Or|add the two of them|P(red or blue) = 5/8', 'dice|A jar, a die|to warm up|P(a 6) = 1/6'),
    s('Two things at once, and trees with branches.', 'times|And|multiply the two|1/2 × 3/6 = 1/4', 'tree|Trees|go along the branches|1/2 × 3/4 = 3/8', 'not|Not, or|with more colors in the jar|P(not blue) = 4/7'),
    s('Everything, with experiments and predictions.', 'flask|Experiments|what really happened|13 heads out of 30: 13/30', 'predict|Predictions|about how many times?|1/6 of 120: about 20', 'tree|Trees, and, or|all of them, mixed|1/2 × 3/4 = 3/8'),
  ],
  waves: [
    s('Is it a sine or a cosine? And how high does it go?', 'wave|Sine, or cosine|look where it starts|from 0, or from the top', 'high|How high|the number in front|y = 2 cos x: up to 2', 'rule|The equation|which one is this wave?|y = 3 sin x'),
    s('Its values, its lowest point, and how many waves there are.', 'point|A value|what is y at this x?|y = 2 cos x, x = 0', 'low|How low|the lowest y|y = 2 cos x: down to −2', 'many|How many waves|whole ones, from 0 to 2π|y = 2 cos 3x: 3'),
    s('How long is one whole wave?', 'long|One whole wave|divide 2π by the number|y = 2 cos 3x: 2π/3', 'many|How many waves|from 0 to 2π|y = 2 cos 3x: 3', 'rule|The equation|its height and its waves|y = 2 sin 2x'),
    s('Waves that moved up, and all the others.', 'mid|The middle|how far up did it move?|y = 2 cos x + 2', 'long|One whole wave|divide 2π by the number|y = 2 cos 3x: 2π/3', 'rule|The equation|its height and its waves|y = 2 sin 2x'),
  ],
  // ——— grades 1 to 4 ———
  placevalue: [
    s('Bars of ten and little cubes: count them all.', 'bars|Count them|how many tens? how many ones?|5 bars, 5 cubes: 55', 'digits|Tens and ones|look at the two digits|47: 4 tens, 7 ones', 'build|Make the number|put tens and ones together|4 tens and 7 ones: 47'),
    s('What is each digit worth? Which number is bigger?', 'plus|Take it apart|the tens plus the ones|40 + 7 = 47', 'compare|Which is bigger?|look at the tens first|59, or 58', 'bars|10 more|put one more bar|51, and 10 more: 61'),
    s('Tricky order, close numbers, and too many ones.', 'swap|Tricky order|this time the ones come first|7 ones and 4 tens: 47', 'build|Too many ones|10 of them make a bar|4 tens, 15 ones: 55', 'compare|Which is bigger?|the tens are the same|51, or 58'),
    s('Everything, and how to get to 100.', 'square|Up to 100|how many more tens?|8 tens and 2 tens', 'build|Too many ones|10 of them make a bar|4 tens, 15 ones: 55', 'swap|Tricky order|this time the ones come first|7 ones and 4 tens: 47'),
  ],
  moneytime: [
    s('The coins you know, and the two hands of the clock.', 'coin|One coin|how many cents is it?|a nickel is 5¢', 'coins|Count the same|by 5s, or by 10s|5, 10, 15, 20, 25', 'clock|The two hands|the hour, and the minutes|on the 6: 30 minutes'),
    s('Mixed coins, a dollar bill, and what time it is.', 'coins|Mixed coins|start with the biggest|25, 35, 45, 46: 46¢', 'clock|Read the clock|the short hand, then the long|7:30', 'sun|AM or PM|in the morning, or later?|dinner at 6:30 PM'),
    s('You pay, you get change, and you say what time it will be.', 'bill|Change|how much do you get back?|100¢ − 55¢ = 45¢', 'coins|Fewest coins|start with the biggest|45¢: 25, 10 and 10', 'clock|Later|add the minutes|7:30 and 30 minutes: 8:00'),
    s('Tricky coins, noon and midnight, and the 24-hour clock.', 'digital|The 24-hour clock|in the afternoon, add 12|7:30 PM is 1930', 'sun|Noon, midnight|which one is 12 PM?|12:00 PM is noon', 'bill|Is it enough?|count it, then compare|70¢, and an apple is 85¢'),
  ],
  equalfrac: [
    s('Cut each part again: new numbers, but the same fraction.', 'bar|Times 2, times 3|the top and the bottom|2/3 = 4/6', 'top|The missing top|times the same number|2/3 = ?/6', 'bottom|The missing bottom|times the same number|2/3 = 4/?'),
    s('Up to times 5, and are the two fractions equal?', 'compare|Equal, or not|is it times the same number?|1/2 and 4/8', 'top|The missing top|up to times 5|1/2 = ?/10', 'bottom|The missing bottom|up to times 5|1/2 = 5/?'),
    s('You make fractions simpler, and compare them.', 'simp|The simplest form|divide both by the same|4/6 = 2/3', 'leq|Which is bigger?|make the bottoms the same|1/3 < 7/9', 'compare|Equal, or not|is it times the same number?|1/2 and 4/8'),
    s('The simplest form, any two fractions, and one half.', 'simp|The simplest form|with bigger numbers|6/12 = 1/2', 'leq|Any two of them|find the same bottom|1/2 < 5/6', 'half|One half|is it more, or less?|4/7 is more than 1/2'),
  ],
  tenths: [
    s('A square cut in 10 columns, then in 100 little squares.', 'tenths|Tenths|count the columns|5 columns: 0.5', 'square|Hundredths|count the little squares|5 little ones: 0.05', 'digits|The digits|tenths first, then hundredths|0.55'),
    s('Decimals are fractions too, and they stand on a line.', 'frac|As a fraction|how many out of 100?|0.52 = 52/100', 'digits|As a decimal|two places after the point|52/100 = 0.52', 'numline|On the line|which decimal is it?|0.5 is in the middle'),
    s('Closer together on the line, adding, and comparing.', 'plus|Put them together|make them all hundredths|5/10 + 5/100 = 55/100', 'leq|Which is bigger?|look at the tenths first|0.18 < 0.54', 'numline|On the line|with hundredths now|0.55'),
    s('Tricky ones, money, and all the others.', 'coin|Money|how many cents is it?|$0.30 is 30¢', 'leq|Tricky ones|0.5 is as much as 0.50|0.5 > 0.45', 'plus|Put them together|make them all hundredths|5/10 + 5/100 = 55/100'),
  ],
};
