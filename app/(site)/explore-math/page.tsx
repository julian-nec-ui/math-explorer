import type { CSSProperties } from 'react';
import { PageHead } from '@/components/site/fields';
import { GradeCarousels } from '@/components/site/GradeCarousel';

// (it. 518, Julian) Explore math — a page of its own, in the tab's green (Multiplication's)
// (it. 916, Julian) the three schools, each a 3D carousel of its grades (GradeCarousel)
const C = '#009900';

export default function ExploreMathPage() {
  return (
    <div className="site-explore" style={{ '--c': C } as CSSProperties}>
      <PageHead c={C} title="Explore math" lede="Grades 1 to 12, school by school — slide through the grades, tap one to see what it teaches." />
      <GradeCarousels />
    </div>
  );
}
