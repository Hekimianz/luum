export function BagIcon() {
  return (
    <svg aria-hidden width="22" height="24" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M3 6.5h14L18.5 20h-17L3 6.5ZM6 9V6a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function Sprig() {
  return (
    <svg aria-hidden viewBox="0 0 58 26" className="h-6 w-auto" fill="currentColor">
      <path d="M2 22C15 18 31 20 47 7" stroke="currentColor" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      <path d="M21 18.2C17.5 11 10 9.2 6 9.4c2.9 4.3 8.5 8.1 15 8.8ZM31 15.3C29.4 8.3 24 5 20.7 3.9c.6 5.7 6.2 10.8 10.3 11.4ZM39.7 11.2C41.3 4.7 49 2.2 55.8 2c-3.1 5-9.6 8.5-16.1 9.2ZM17.1 19.1c6.8-1 13.2 2.2 15.6 4.8-5.6.6-12.4-1.6-15.6-4.8ZM33.6 14.2c6.6-2 13.2-.9 17.2 1.5-4.5 1.6-13.3 1.6-17.2-1.5Z" />
    </svg>
  );
}

export function Arrow() {
  return (
    <svg aria-hidden width="20" height="22" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M10 2c-.5 6 .5 10 0 17m-7-7c2 2.8 5 5.6 7 7.5 2-2.5 4.5-5 7-7" />
    </svg>
  );
}

export function ContourLines({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.85"
      className={`pointer-events-none absolute bottom-0 opacity-20 ${className}`}
    >
      {Array.from({ length: 15 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 14} 204 C${105 + i * 8} ${162 + i * 2} ${153 + i * 6} ${218 - i * 4} ${195 + i * 6} ${112 + i * 2} S${272 + i * 4} ${43 + i * 5} 324 ${10 + i * 6}`}
        />
      ))}
    </svg>
  );
}
