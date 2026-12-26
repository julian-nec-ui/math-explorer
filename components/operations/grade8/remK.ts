// (it. 1098) how much bigger than 16px the browser writes (Chrome's Settings › Appearance › Font size): 1 as it comes, 1.375 at 22px. What is
// measured in rem grows by itself; what a board counts in px has to be multiplied by this
export const remK = (): number => (typeof document === 'undefined' ? 1 : (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16);
// a distance written in px in globals.css (`--k-solids-foot`)
export const rawPx = (v: string): number => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
