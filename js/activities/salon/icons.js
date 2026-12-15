// 도구 그림 (버튼과 손가락 따라다니는 도구에 같이 써요)
const L = 'stroke="#6b5560" stroke-width="2.5" stroke-linejoin="round"';

export const ICONS = {
  scissors: () => `<svg viewBox="0 0 64 64">
    <path d="M24 38 L58 6 L54 18 L30 44 Z" fill="#e4eaf1" ${L}/>
    <path d="M30 42 L60 14 L58 26 L36 50 Z" fill="#cfd8e3" ${L}/>
    <circle cx="16" cy="46" r="9" fill="#ff8fc7" ${L}/><circle cx="16" cy="46" r="4" fill="#fff"/>
    <circle cx="30" cy="54" r="9" fill="#ff8fc7" ${L}/><circle cx="30" cy="54" r="4" fill="#fff"/>
    <circle cx="31" cy="42" r="3" fill="#ffd93d"/></svg>`,
  brush: (c = '#ff8fc7') => `<svg viewBox="0 0 64 64">
    <path d="M6 60 L28 38" stroke="#c98e5a" stroke-width="9" stroke-linecap="round"/>
    <path d="M26 30 L36 40 L32 44 L22 34 Z" fill="#dfe6ee" ${L}/>
    <path d="M33 27 Q48 10 60 4 Q55 18 39 33 Z" fill="${c}" ${L}/></svg>`,
  dye: (c = '#ff8fc7') => `<svg viewBox="0 0 64 64">
    <rect x="18" y="22" width="28" height="36" rx="8" fill="${c}" ${L}/>
    <rect x="25" y="10" width="14" height="14" rx="3" fill="#fff4f8" ${L}/>
    <path d="M32 10 L32 4 L44 4" fill="none" ${L}/>
    <rect x="23" y="32" width="18" height="12" rx="3" fill="#fff" opacity=".85"/>
    <path d="M24 28 Q26 48 24 54" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/></svg>`,
  dryer: () => `<svg viewBox="0 0 64 64">
    <path d="M22 36 L16 60 L28 60 L33 38 Z" fill="#ffd1e6" ${L}/>
    <circle cx="25" cy="24" r="17" fill="#fff" ${L}/>
    <path d="M38 14 L60 10 L60 36 L38 32 Z" fill="#ffd1e6" ${L}/>
    <circle cx="25" cy="24" r="8" fill="#ffb3d1" ${L}/></svg>`,
  iron: () => `<svg viewBox="0 0 64 64">
    <path d="M10 54 L46 8 L54 14 L18 60 Z" fill="#ff9fcf" ${L}/>
    <path d="M18 56 L52 12" stroke="#fff" stroke-width="2"/>
    <circle cx="13" cy="57" r="4" fill="#c9a7ff"/></svg>`,
  grow: () => `<svg viewBox="0 0 64 64">
    <path d="M10 56 L40 26" stroke="#c9a7ff" stroke-width="7" stroke-linecap="round"/>
    <path d="M46 6 l5 11 12 2 -9 8 2 12 -10 -6 -10 6 2 -12 -9 -8 12 -2 z" fill="#ffd93d" ${L}/></svg>`,
  blush: (c = '#ffa3bd') => `<svg viewBox="0 0 64 64">
    <circle cx="32" cy="34" r="24" fill="#fff4f8" ${L}/>
    <circle cx="32" cy="34" r="16" fill="${c}"/><circle cx="26" cy="28" r="4" fill="#fff" opacity=".6"/></svg>`,
  lip: (c = '#f2879a') => `<svg viewBox="0 0 64 64">
    <rect x="20" y="34" width="24" height="26" rx="4" fill="#ffd1e6" ${L}/>
    <rect x="23" y="24" width="18" height="12" fill="#e9d7a8" ${L}/>
    <path d="M24 24 L24 10 Q32 2 40 8 L40 24 Z" fill="${c}" ${L}/></svg>`,
  eye: (c = '#c9a7ff') => `<svg viewBox="0 0 64 64">
    <rect x="6" y="14" width="52" height="38" rx="10" fill="#fff4f8" ${L}/>
    <circle cx="20" cy="33" r="9" fill="${c}"/><circle cx="44" cy="33" r="9" fill="#ffd1e6"/>
    <path d="M44 24 l2 5 5 1 -4 3 1 5 -4 -3 -4 3 1 -5 -4 -3 5 -1 z" fill="#fff"/></svg>`,
  sticker: () =>
    `<svg viewBox="0 0 64 64"><text x="32" y="44" font-size="36" text-anchor="middle">💖</text></svg>`,
  wipe: () =>
    `<svg viewBox="0 0 64 64"><text x="32" y="44" font-size="36" text-anchor="middle">🧽</text></svg>`,
};
