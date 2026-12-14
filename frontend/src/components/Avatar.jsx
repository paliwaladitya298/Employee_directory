import { useState } from 'react';
import { resolveMediaUrl } from '../services/api';

const PALETTES = [
  'bg-blue-100 text-blue-700 border-blue-200',
  'bg-indigo-100 text-indigo-700 border-indigo-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-slate-200 text-slate-700 border-slate-300',
  'bg-sky-100 text-sky-700 border-sky-200',
];

const getInitials = (firstName = '', lastName = '') => {
  const f = String(firstName).trim().charAt(0);
  const l = String(lastName).trim().charAt(0);
  return `${f}${l}`.toUpperCase() || 'EM';
};

const getPalette = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTES[Math.abs(hash) % PALETTES.length];
};

const SIZE_CLASSES = {
  xs: 'h-7 w-7 text-xs',
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

const Avatar = ({
  src,
  firstName = '',
  lastName = '',
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = resolveMediaUrl(src);
  const initials = getInitials(firstName, lastName);
  const palette = getPalette(`${firstName}${lastName}`);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (resolvedSrc && !imgError) {
    return (
      <img
        src={resolvedSrc}
        alt={`${firstName} ${lastName}`.trim() || 'Employee avatar'}
        onError={() => setImgError(true)}
        className={`${sizeClass} rounded-full object-cover border border-[#E2E8F0] shrink-0 bg-slate-100 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={`${firstName} ${lastName}`.trim() || 'Employee avatar'}
      className={`${sizeClass} ${palette} rounded-full border flex items-center justify-center font-semibold tracking-wide shrink-0 select-none ${className}`}
    >
      {initials}
    </div>
  );
};

export default Avatar;
