import React from 'react';
import type { OperatorSigilId } from '../../types/roadmap';

interface Props {
  sigilId: OperatorSigilId;
  className?: string;
}

export const SIGIL_OPTIONS: { id: OperatorSigilId; label: string }[] = [
  { id: 'compass', label: 'Compass' },
  { id: 'cipher', label: 'Cipher' },
  { id: 'anvil', label: 'Anvil' },
  { id: 'prism', label: 'Prism' },
  { id: 'vector', label: 'Vector' },
  { id: 'shield', label: 'Shield' },
];

export const OperatorSigilIcon: React.FC<Props> = ({ sigilId, className = 'w-5 h-5' }) => {
  switch (sigilId) {
    case 'cipher':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9 9h6v6H9z" />
          <path d="M12 4v5M12 15v5M4 12h5M15 12h5" />
        </svg>
      );
    case 'anvil':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path d="M3 8h18l-3 5H7L3 8z" />
          <path d="M8 13l-1 6h10l-1-6" />
          <path d="M5 19h14" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <polygon points="12,3 21,19 3,19" />
          <line x1="12" y1="3" x2="12" y2="19" />
          <line x1="7.5" y1="13" x2="16.5" y2="13" />
        </svg>
      );
    case 'vector':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <circle cx="6" cy="18" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <path d="M8 16L16 8" />
          <path d="M12 6h6v6" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <path d="M12 3l8 3.5v6c0 4.5-3.4 8-8 9.5-4.6-1.5-8-5-8-9.5v-6L12 3z" />
          <path d="M9 12l2.2 2.2L15.5 10" />
        </svg>
      );
    case 'compass':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" />
        </svg>
      );
  }
};
