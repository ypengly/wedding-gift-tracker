/* ===========================================================
   Icons — a small set of hand-tuned line icons used throughout
   the app instead of emoji. Same stroke weight (1.5) and
   rounded joins as the thread-divider motif, so every icon
   feels like it belongs to one drawn set rather than borrowed
   from the OS emoji font (which renders differently on every
   device anyway — not exactly "responsive").
   =========================================================== */

const Icons = (() => {
  const wrap = (inner, size = 18) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

  return {
    // Interlocking rings — the brand mark, replaces the ring emoji.
    rings: (size) =>
      wrap(
        `<circle cx="9" cy="14" r="6" stroke="currentColor" stroke-width="1.6"/>
         <circle cx="16" cy="14" r="6" stroke="currentColor" stroke-width="1.6"/>
         <path d="M9 8.2 L11.2 3.5 L15.4 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
        size
      ),
    home: (size) =>
      wrap(
        `<path d="M4 11.5 12 4l8 7.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M6 10v9.2a.8.8 0 0 0 .8.8H9.6a.8.8 0 0 0 .8-.8V15a1.6 1.6 0 0 1 3.2 0v4.2a.8.8 0 0 0 .8.8h2.8a.8.8 0 0 0 .8-.8V10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
        size
      ),
    plus: (size) =>
      wrap(
        `<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
        size
      ),
    chart: (size) =>
      wrap(
        `<path d="M4 20V10M11 20V4M18 20v-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M3 20h18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        size
      ),
    moon: (size) =>
      wrap(
        `<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 6.8 6.8 0 0 0 20 14.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`,
        size
      ),
    sun: (size) =>
      wrap(
        `<circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.6"/>
         <path d="M12 3v2.4M12 18.6V21M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M3 12h2.4M18.6 12H21M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        size
      ),
    logout: (size) =>
      wrap(
        `<path d="M9 4H6.8A1.8 1.8 0 0 0 5 5.8v12.4A1.8 1.8 0 0 0 6.8 20H9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M13 8l4 4-4 4M17 12H9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
        size
      ),
    print: (size) =>
      wrap(
        `<path d="M7 8.5V4.8A.8.8 0 0 1 7.8 4h8.4a.8.8 0 0 1 .8.8V8.5" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
         <rect x="4.5" y="8.5" width="15" height="7.5" rx="1.4" stroke="currentColor" stroke-width="1.6"/>
         <path d="M7 15v4.2a.8.8 0 0 0 .8.8h8.4a.8.8 0 0 0 .8-.8V15" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
         <path d="M7.5 11.5h1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        size
      ),
    search: (size) =>
      wrap(
        `<circle cx="10.5" cy="10.5" r="6" stroke="currentColor" stroke-width="1.6"/>
         <path d="M19 19l-4.3-4.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        size
      ),
    edit: (size) =>
      wrap(
        `<path d="M14.5 5.5 18.5 9.5 8 20H4v-4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`,
        size
      ),
    trash: (size) =>
      wrap(
        `<path d="M5 7h14M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M7 7v11.8A1.2 1.2 0 0 0 8.2 20h7.6a1.2 1.2 0 0 0 1.2-1.2V7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
         <path d="M10.2 11v5M13.8 11v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
        size
      ),
    qr: (size) =>
      wrap(
        `<rect x="4" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/>
         <rect x="14" y="4" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/>
         <rect x="4" y="14" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/>
         <path d="M14 14h2.5v2.5H14ZM19 14h1v1h-1ZM14 19h1v1h-1ZM17.5 17.5h1v1h-1ZM19 19h1v1h-1Z" fill="currentColor"/>`,
        size
      ),
    users: (size) =>
      wrap(
        `<circle cx="9" cy="8.5" r="3" stroke="currentColor" stroke-width="1.6"/>
         <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
         <path d="M15.5 6.2a3 3 0 0 1 0 5.9M18.5 19.5a5 5 0 0 0-3.4-5.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        size
      ),
    coin: (size) =>
      wrap(
        `<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.6"/>
         <path d="M12 7.5v9M14.6 9.4c0-1-1-1.7-2.6-1.7-1.6 0-2.6.7-2.6 1.6 0 2.5 5.2 1.1 5.2 3.5 0 1-1 1.7-2.6 1.7-1.6 0-2.6-.7-2.6-1.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
        size
      ),
    check: (size) =>
      wrap(`<path d="M5 12.5 9.5 17 19 6.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, size),
    lock: (size) =>
      wrap(
        `<rect x="5.5" y="10.5" width="13" height="9" rx="1.6" stroke="currentColor" stroke-width="1.6"/>
         <path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        size
      ),
    unlock: (size) =>
      wrap(
        `<rect x="5.5" y="10.5" width="13" height="9" rx="1.6" stroke="currentColor" stroke-width="1.6"/>
         <path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.1-1.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
        size
      ),
  };
})();