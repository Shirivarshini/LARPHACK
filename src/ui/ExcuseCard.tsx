import { EXCUSE_IDS, EXCUSES } from '../progress';
import type { ExcuseId } from '../types/game';
import '../styles/collection.css';

interface Props {
  id: ExcuseId;
  isNew?: boolean;
  className?: string;
}

function ExcuseArt({ id }: { id: ExcuseId }) {
  switch (id) {
    case 'never_filed':
      return (
        <>
          <rect x="20" y="34" width="60" height="32" rx="3" fill="#6b513e" stroke="#14161a" strokeWidth="2.5" />
          <rect x="25" y="42" width="50" height="20" rx="2" fill="#8b6b52" stroke="#14161a" strokeWidth="2" />
          <rect x="43" y="49" width="14" height="5" rx="2" fill="#ffc857" stroke="#14161a" strokeWidth="1.8" />
          <rect x="30" y="13" width="30" height="23" rx="2" fill="#f3efe4" stroke="#14161a" strokeWidth="2.2" transform="rotate(-7 45 24)" />
          <line x1="35" y1="20" x2="52" y2="18" stroke="#14161a" strokeWidth="2" strokeLinecap="round" />
          <line x1="36" y1="26" x2="50" y2="24" stroke="#14161a" strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="15" x2="37" y2="15" stroke="#b3261e" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="71" cy="22" r="9" fill="#1d243b" stroke="#14161a" strokeWidth="2" />
          <text x="71" y="26" textAnchor="middle" fill="#ffc857" fontSize="13" fontWeight="700" fontFamily="monospace">?</text>
        </>
      );
    case 'dead_laptop':
      return (
        <>
          <rect x="22" y="20" width="56" height="34" rx="4" fill="#232a3d" stroke="#14161a" strokeWidth="2.5" />
          <rect x="27" y="25" width="46" height="24" rx="2" fill="#14161a" />
          <path d="M36 33 L42 39 M42 33 L36 39 M58 33 L64 39 M64 33 L58 39" stroke="#ff9a8f" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="45" y="42" width="10" height="4" rx="1" fill="none" stroke="#b3261e" strokeWidth="1.6" />
          <rect x="46.5" y="43.2" width="2" height="1.6" fill="#b3261e" />
          <path d="M14 54 H86 L82 62 H18 Z" fill="#525b70" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M62 56 C65 48 70 43 76 41" fill="none" stroke="#2f8f4e" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="67" cy="49" rx="4" ry="2" transform="rotate(-30 67 49)" fill="#2f8f4e" />
          <circle cx="77" cy="39" r="3.5" fill="#f3efe4" stroke="#14161a" strokeWidth="1.5" />
          <circle cx="81" cy="43" r="3.5" fill="#f3efe4" stroke="#14161a" strokeWidth="1.5" />
          <circle cx="74" cy="44" r="3.5" fill="#f3efe4" stroke="#14161a" strokeWidth="1.5" />
          <circle cx="77" cy="42" r="2.4" fill="#ffc857" stroke="#14161a" strokeWidth="1.4" />
        </>
      );
    case 'file_ate_it':
      return (
        <>
          <path
            d="M27 12 H59 L69 22 V30 C63 31 61 36 65 39 C60 42 60 47 65 49 C62 53 64 58 69 59 V66 H27 Z"
            fill="#f3efe4"
            stroke="#14161a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M59 12 V22 H69" fill="#ddd5c2" stroke="#14161a" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="34" y1="26" x2="54" y2="26" stroke="#14161a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="34" y1="35" x2="56" y2="35" stroke="#14161a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="34" y1="44" x2="52" y2="44" stroke="#14161a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="34" y1="53" x2="49" y2="53" stroke="#b3261e" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="76" cy="41" r="2.4" fill="#f3efe4" stroke="#14161a" strokeWidth="1.6" />
          <circle cx="81" cy="49" r="1.9" fill="#f3efe4" stroke="#14161a" strokeWidth="1.6" />
          <circle cx="74" cy="54" r="1.6" fill="#f3efe4" stroke="#14161a" strokeWidth="1.5" />
        </>
      );
    case 'power_company':
      return (
        <>
          <rect x="14" y="10" width="72" height="58" rx="6" fill="#182038" stroke="#14161a" strokeWidth="2.2" />
          <line x1="50" y1="10" x2="50" y2="22" stroke="#f3efe4" strokeWidth="2.4" />
          <path d="M44 22 H56 L55 28 H45 Z" fill="#8b93a6" stroke="#14161a" strokeWidth="1.8" />
          <circle cx="50" cy="39" r="11" fill="#2c3654" stroke="#f3efe4" strokeWidth="2" />
          <path d="M47 36 L52 39 L48 43" fill="none" stroke="#ff9a8f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="30" cy="54" r="3" fill="#f3efe4" />
          <circle cx="30" cy="54" r="1.3" fill="#14161a" />
          <circle cx="38" cy="54" r="3" fill="#f3efe4" />
          <circle cx="38" cy="54" r="1.3" fill="#14161a" />
          <path d="M72 22 L66 34 H73 L68 46" fill="none" stroke="#ffc857" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="63" y1="30" x2="77" y2="40" stroke="#b3261e" strokeWidth="2.6" strokeLinecap="round" />
        </>
      );
    case 'wifi_gone':
      return (
        <>
          <line x1="34" y1="44" x2="30" y2="22" stroke="#14161a" strokeWidth="3" strokeLinecap="round" />
          <path d="M66 44 L69 32 L78 27" fill="none" stroke="#14161a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="20" y="44" width="60" height="18" rx="4" fill="#273047" stroke="#14161a" strokeWidth="2.5" />
          <circle cx="31" cy="53" r="2.6" fill="#b3261e" />
          <circle cx="40" cy="53" r="2.6" fill="#ff9a8f" />
          <rect x="52" y="51" width="18" height="4" rx="2" fill="#525d78" />
          <path d="M40 27 A14 14 0 0 1 60 27" fill="none" stroke="#14161a" strokeWidth="2.4" strokeDasharray="3 4" strokeLinecap="round" />
          <path d="M34 20 A22 22 0 0 1 66 20" fill="none" stroke="#14161a" strokeWidth="2.2" strokeDasharray="3 5" strokeLinecap="round" opacity="0.55" />
          <circle cx="44" cy="34" r="2" fill="#ffc857" stroke="#14161a" strokeWidth="1.2" />
          <circle cx="50" cy="34" r="2" fill="#ffc857" stroke="#14161a" strokeWidth="1.2" />
          <circle cx="56" cy="34" r="2" fill="#ffc857" stroke="#14161a" strokeWidth="1.2" />
        </>
      );
    case 'overslept':
      return (
        <>
          <path
            d="M16 44 C16 34 26 31 50 33 C74 31 84 34 84 44 C84 56 76 62 50 60 C24 62 16 56 16 44 Z"
            fill="#e9e2d0"
            stroke="#14161a"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M36 42 C42 47 58 47 64 42" fill="none" stroke="#9b9282" strokeWidth="2.2" strokeLinecap="round" />
          <text x="58" y="29" fill="#1d243b" fontSize="13" fontWeight="700" fontFamily="monospace">z</text>
          <text x="67" y="21" fill="#1d243b" fontSize="16" fontWeight="700" fontFamily="monospace">Z</text>
          <text x="77" y="15" fill="#b3261e" fontSize="11" fontWeight="700" fontFamily="monospace">z</text>
          <path d="M27 14 A9 9 0 1 0 36 25 A7 7 0 1 1 27 14 Z" fill="#ffc857" stroke="#14161a" strokeWidth="1.8" />
        </>
      );
    case 'starving':
      return (
        <>
          <path d="M22 36 H78 C77 54 66 63 50 63 C34 63 23 54 22 36 Z" fill="#b3261e" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="38" y="61" width="24" height="5" rx="2" fill="#8c1d17" stroke="#14161a" strokeWidth="2" />
          <path d="M26 36 C32 28 42 29 50 32 C58 28 69 29 74 36 Z" fill="#ffc857" stroke="#14161a" strokeWidth="2.2" />
          <path d="M35 35 C39 31 44 35 49 32 C54 35 60 31 65 35" fill="none" stroke="#c27a1a" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="24" x2="78" y2="18" stroke="#6b4b32" strokeWidth="3" strokeLinecap="round" />
          <line x1="22" y1="29" x2="80" y2="25" stroke="#876143" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 18 C38 14 42 12 40 9 M54 15 C52 11 56 9 54 6" fill="none" stroke="#525b70" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'almost':
      return (
        <>
          <rect x="16" y="12" width="68" height="54" rx="4" fill="#232a3d" stroke="#14161a" strokeWidth="2.5" />
          <rect x="20" y="16" width="60" height="28" rx="2" fill="#b3261e" stroke="#14161a" strokeWidth="2" />
          <line x1="20" y1="25" x2="80" y2="25" stroke="#14161a" strokeWidth="1.6" opacity="0.45" />
          <line x1="20" y1="34" x2="80" y2="34" stroke="#14161a" strokeWidth="1.6" opacity="0.45" />
          <text x="50" y="34" textAnchor="middle" fill="#f3efe4" fontSize="11" fontWeight="700" fontFamily="monospace">11:59</text>
          <rect x="48" y="49" width="26" height="12" rx="3" fill="#247a43" stroke="#14161a" strokeWidth="2" />
          <path d="M22 57 H40 C43 57 44 52 40 52 H34 L38 48 C40 46 37 43 35 45 L26 52 Z" fill="#f3c69f" stroke="#14161a" strokeWidth="2" strokeLinejoin="round" />
        </>
      );
    case 'barely_started':
      return (
        <>
          <rect x="20" y="12" width="44" height="54" rx="2" fill="#f3efe4" stroke="#14161a" strokeWidth="2.5" />
          <line x1="27" y1="28" x2="57" y2="28" stroke="#9aa8c2" strokeWidth="1.6" />
          <line x1="27" y1="38" x2="57" y2="38" stroke="#9aa8c2" strokeWidth="1.6" />
          <line x1="27" y1="48" x2="57" y2="48" stroke="#9aa8c2" strokeWidth="1.6" />
          <line x1="27" y1="58" x2="57" y2="58" stroke="#9aa8c2" strokeWidth="1.6" />
          <text x="27" y="25" fill="#14161a" fontSize="11" fontWeight="700" fontFamily="Georgia, serif">The</text>
          <circle cx="51" cy="49" r="9" fill="none" stroke="#8b5a36" strokeWidth="2.2" opacity="0.55" />
          <circle cx="74" cy="26" r="13" fill="#f3efe4" stroke="#14161a" strokeWidth="2.5" />
          <line x1="74" y1="26" x2="74" y2="18" stroke="#14161a" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="74" y1="26" x2="80" y2="22" stroke="#b3261e" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="74" cy="26" r="2" fill="#14161a" />
        </>
      );
  }
}

export function ExcuseCard({ id, isNew = false, className }: Props) {
  const number = EXCUSE_IDS.indexOf(id) + 1;
  const excuse = EXCUSES[id];

  return (
    <article className={className ? `excuse-card ${className}` : 'excuse-card'}>
      {isNew && <span className="excuse-ribbon">New</span>}
      <div className="excuse-frame">
        <p className="excuse-num">Excuse no. {number}</p>
        <div className="excuse-art-box">
          <svg className="excuse-art" viewBox="0 0 100 76" aria-hidden="true">
            <ExcuseArt id={id} />
          </svg>
          <span className="excuse-stamp" aria-hidden="true">EXCUSED</span>
        </div>
        <h3 className="excuse-title">{excuse.title}</h3>
        <p className="excuse-line">{excuse.line}</p>
      </div>
    </article>
  );
}
