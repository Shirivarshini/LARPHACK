import type { UnlockId } from '../types/game';
import '../styles/collection.css';

interface Props {
  id: UnlockId;
  className?: string;
}

function UnlockArt({ id }: { id: UnlockId }) {
  switch (id) {
    case 'poster_cat':
      return (
        <>
          <rect x="11" y="6" width="42" height="52" rx="4" fill="#2c2432" stroke="#14161a" strokeWidth="2.5" />
          <rect x="16" y="11" width="32" height="42" rx="2" fill="#f3efe4" />
          <rect x="19" y="14" width="26" height="36" rx="1.5" fill="#f6c76d" />
          <circle cx="38" cy="21" r="4" fill="#f3efe4" />
          <path d="M24 44 C24 34 26 30 32 30 C38 30 40 34 40 44 Z" fill="#1b2030" />
          <circle cx="32" cy="28" r="6" fill="#1b2030" />
          <polygon points="26,25 27,19 31,23" fill="#1b2030" />
          <polygon points="38,25 37,19 33,23" fill="#1b2030" />
          <circle cx="30" cy="28" r="1.2" fill="#ffc857" />
          <circle cx="34" cy="28" r="1.2" fill="#ffc857" />
          <path d="M39 42 C44 41 44 35 41 34" fill="none" stroke="#1b2030" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case 'poster_space':
      return (
        <>
          <rect x="11" y="6" width="42" height="52" rx="4" fill="#1b2236" stroke="#14161a" strokeWidth="2.5" />
          <rect x="16" y="11" width="32" height="42" rx="2" fill="#f3efe4" />
          <rect x="19" y="14" width="26" height="36" rx="1.5" fill="#171f3b" />
          <circle cx="24" cy="20" r="1.3" fill="#f3efe4" />
          <circle cx="39" cy="19" r="1.6" fill="#ffc857" />
          <circle cx="23" cy="43" r="1.2" fill="#f3efe4" />
          <circle cx="40" cy="41" r="1.2" fill="#ff9a8f" />
          <ellipse cx="32" cy="32" rx="12" ry="3.8" transform="rotate(-22 32 32)" fill="none" stroke="#ffc857" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="6.5" fill="#e06f4e" stroke="#14161a" strokeWidth="1.5" />
          <path d="M22 36 A12 3.8 -22 0 0 42 28" fill="none" stroke="#ffc857" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
    case 'hoodie_teal':
      return (
        <>
          <path
            d="M21 15 C24 9 40 9 43 15 L54 24 L48 34 L44 31 L44 54 L20 54 L20 31 L16 34 L10 24 Z"
            fill="#2b8a8c"
            stroke="#14161a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M23 15 C26 21 38 21 41 15 C38 11 26 11 23 15 Z" fill="#1d6166" stroke="#14161a" strokeWidth="2" />
          <line x1="29" y1="20" x2="29" y2="31" stroke="#f3efe4" strokeWidth="2" strokeLinecap="round" />
          <line x1="35" y1="20" x2="35" y2="29" stroke="#f3efe4" strokeWidth="2" strokeLinecap="round" />
          <path d="M25 38 H39 L41 48 H23 Z" fill="#227175" stroke="#14161a" strokeWidth="2" strokeLinejoin="round" />
          <rect x="20" y="51" width="24" height="4" rx="1" fill="#1d6166" stroke="#14161a" strokeWidth="1.8" />
        </>
      );
    case 'hoodie_gold':
      return (
        <>
          <path
            d="M21 15 C24 9 40 9 43 15 L54 24 L48 34 L44 31 L44 54 L20 54 L20 31 L16 34 L10 24 Z"
            fill="#e8ad35"
            stroke="#14161a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M23 15 C26 21 38 21 41 15 C38 11 26 11 23 15 Z" fill="#b97d16" stroke="#14161a" strokeWidth="2" />
          <line x1="29" y1="20" x2="29" y2="31" stroke="#14161a" strokeWidth="2" strokeLinecap="round" />
          <line x1="35" y1="20" x2="35" y2="29" stroke="#14161a" strokeWidth="2" strokeLinecap="round" />
          <path d="M25 38 H39 L41 48 H23 Z" fill="#cf9320" stroke="#14161a" strokeWidth="2" strokeLinejoin="round" />
          <rect x="20" y="51" width="24" height="4" rx="1" fill="#b97d16" stroke="#14161a" strokeWidth="1.8" />
        </>
      );
    case 'lamp_rose':
      return (
        <>
          <polygon points="18,32 42,32 48,54 12,54" fill="#ffc857" opacity="0.28" />
          <path d="M35 53 L41 36 L34 22" fill="none" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="41" cy="36" r="2.6" fill="#e8ad35" stroke="#14161a" strokeWidth="1.8" />
          <path d="M18 32 L24 16 H38 L44 32 Z" fill="#d96b86" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="31" cy="32" rx="13" ry="2.6" fill="#ffdf9a" stroke="#14161a" strokeWidth="1.8" />
          <path d="M22 55 C22 50 44 50 44 55 Z" fill="#c95673" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
        </>
      );
    case 'lamp_mint':
      return (
        <>
          <polygon points="18,32 42,32 48,54 12,54" fill="#ffc857" opacity="0.28" />
          <path d="M35 53 L41 36 L34 22" fill="none" stroke="#14161a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="41" cy="36" r="2.6" fill="#e8ad35" stroke="#14161a" strokeWidth="1.8" />
          <path d="M18 32 L24 16 H38 L44 32 Z" fill="#5ec29b" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="31" cy="32" rx="13" ry="2.6" fill="#ffdf9a" stroke="#14161a" strokeWidth="1.8" />
          <path d="M22 55 C22 50 44 50 44 55 Z" fill="#429f7c" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
        </>
      );
  }
}

export function UnlockIcon({ id, className }: Props) {
  return (
    <svg
      className={className ? `unlock-icon ${className}` : 'unlock-icon'}
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <UnlockArt id={id} />
    </svg>
  );
}
