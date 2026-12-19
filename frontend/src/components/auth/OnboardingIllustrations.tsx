export function FlashcardsIllustration() {
  return (
    <svg
      width="270"
      height="240"
      viewBox="0 0 270 240"
      role="img"
      aria-label="Stack of flashcards"
      className="max-w-full h-auto"
    >
      <circle cx="135" cy="120" r="108" fill="#e5f5e0" />
      <rect
        x="62"
        y="64"
        width="120"
        height="136"
        rx="16"
        transform="rotate(-10 122 132)"
        fill="#a1d99b"
      />
      <rect
        x="82"
        y="56"
        width="120"
        height="136"
        rx="16"
        transform="rotate(6 142 124)"
        fill="#74c476"
      />
      <rect
        x="72"
        y="50"
        width="126"
        height="144"
        rx="16"
        fill="#fff"
        stroke="#1f8040"
        strokeWidth="4"
      />
      <text
        x="135"
        y="124"
        textAnchor="middle"
        fontFamily="Nunito, sans-serif"
        fontSize="56"
        fontWeight="900"
        fill="#1f8040"
      >
        A
      </text>
      <path
        d="M96 152H174M96 168H150"
        stroke="#c7e9c0"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M214 56l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#FFB020" />
    </svg>
  );
}

export function LaneRunnerIllustration() {
  return (
    <svg
      width="270"
      height="240"
      viewBox="0 0 270 240"
      role="img"
      aria-label="Three lane runner with answer gates"
      className="max-w-full h-auto"
    >
      <circle cx="135" cy="120" r="108" fill="#e5f5e0" />
      <path d="M104 40H166L236 208H34Z" fill="#00441b" />
      <path
        d="M135 40V208M120 40L84 208M150 40L186 208"
        stroke="#74c476"
        strokeWidth="3"
        strokeDasharray="8 8"
      />
      <rect x="94" y="52" width="82" height="22" rx="6" fill="#fff" />
      <rect x="100" y="58" width="22" height="10" rx="3" fill="#a1d99b" />
      <rect x="124" y="58" width="22" height="10" rx="3" fill="#1f8040" />
      <rect x="148" y="58" width="22" height="10" rx="3" fill="#a1d99b" />
      <circle cx="135" cy="176" r="14" fill="#FFB020" />
      <rect x="123" y="188" width="24" height="16" rx="8" fill="#1f8040" />
    </svg>
  );
}

export function StreakIllustration() {
  return (
    <svg
      width="270"
      height="240"
      viewBox="0 0 270 240"
      role="img"
      aria-label="Streak flame and coins"
      className="max-w-full h-auto"
    >
      <circle cx="135" cy="120" r="108" fill="#e5f5e0" />
      <path
        d="M135 44c6 24 42 40 42 82a42 42 0 0 1-84 0c0-16 8-26 16-34 2 12 6 18 14 22-4-26-2-48 12-70z"
        fill="#F97316"
      />
      <path
        d="M135 108c4 14 20 22 20 40a20 20 0 0 1-40 0c0-10 6-16 10-20 2 7 5 10 10 12-2-14-1-22 0-32z"
        fill="#FFB020"
      />
      <circle cx="62" cy="176" r="20" fill="#FFB020" />
      <circle cx="62" cy="176" r="12" fill="none" stroke="#B45309" strokeWidth="3" />
      <circle cx="210" cy="160" r="16" fill="#FFB020" />
      <circle cx="210" cy="160" r="9" fill="none" stroke="#B45309" strokeWidth="3" />
      <rect x="82" y="200" width="106" height="12" rx="6" fill="#c7e9c0" />
      <rect x="82" y="200" width="70" height="12" rx="6" fill="#1f8040" />
    </svg>
  );
}
