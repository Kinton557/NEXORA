export default function Logo({size=32,mark=false}:{size?:number;mark?:boolean}){const id="lg"+size;return(
<svg width={size} height={size} viewBox="0 0 48 48" aria-label="NEXORA" role="img"><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5BF0CB"/><stop offset="1" stopColor="#1FA98C"/></linearGradient></defs>
{!mark&&<rect width="48" height="48" rx="13" fill="#101B2D"/>}
<path d="M12 37V11l24 26V11" fill="none" stroke={`url(#${id})`} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round"/></svg>)}
