// Interpretive drawing of the early municipal seal described by S. A. Gomes, p. 200.
export default function Seal() {
  return <svg viewBox="-60 -60 120 120" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <circle r="57" />
    <circle r="53" strokeWidth="3" strokeDasharray=".2 4.425" />
    <circle r="49" />
    <circle r="46" strokeWidth=".6" />
    {[1, -1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path d="M0 -35 8 -24 18 -31 15 -16 Q8 -18 0 -18M0 -22Q8 -22 16 -20" />
      <circle cy="-29" cx="4" r="1" fill="currentColor" stroke="none" />
      <path d="M15 -16C26 -6 15 7 28 20Q21 22 17 17L20 26Q8 23 10 10M15 -15Q16 2 9 10Q4 16 0 16" />
      <path d="M17 -12C21 -2 14 6 23 16M14 -15Q11 -10 1 -11M12 -5Q7 -8 3 -5M11 -2Q7 -4 4 -2Q7 0 10 -2M8 11Q6 21 15 24L29 32M0 33Q10 30 14 24M0 38Q13 35 19 26" />
      <path d="M32 -8Q33 0 38 1Q33 2 32 10Q31 2 26 1Q31 0 32 -8Z" fill="currentColor" />
      <circle cx="18" cy="-32" r="2" fill="currentColor" />
    </g>)}
    <path d="M1 -5 -1 4 2 4M-4 8Q0 6 4 8Q0 11 -4 8" strokeWidth="1.2" />
    <path d="M0 -42 3 -37 0 -32 -3 -37Z" fill="currentColor" />
  </svg>;
}
