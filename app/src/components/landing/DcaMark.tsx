interface DcaMarkProps {
  size?: number;
  className?: string;
}

/**
 * DCA's globe mark: a journey between two points on one globe. Kept from
 * the previous landing page, recoloured to the new palette (navy and the
 * design's yellow).
 */
export function DcaMark({ size = 36, className }: DcaMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="17" stroke="#181E4B" strokeWidth="1.6" />
      <ellipse cx="20" cy="20" rx="7.5" ry="17" stroke="#181E4B" strokeWidth="1.1" opacity="0.6" />
      <line x1="3" y1="20" x2="37" y2="20" stroke="#181E4B" strokeWidth="1.1" opacity="0.6" />
      <path
        d="M14 13C18 17 22 23 27 27"
        stroke="#F1A501"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="1 3.2"
      />
      <circle cx="14" cy="13" r="2.2" fill="#F1A501" />
      <circle cx="27" cy="27" r="2.2" fill="#DF6951" />
    </svg>
  );
}
