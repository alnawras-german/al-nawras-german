const paths = {
  shield: (
    <>
      <path d="M12 3.5 19 6v5.6c0 4.2-2.8 7.2-7 8.9-4.2-1.7-7-4.7-7-8.9V6l7-2.5Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  bug: (
    <>
      <path d="M8 9.5a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0v-4Z" />
      <path d="M8 11H4.5M8 15H5M16 11h3.5M16 15h3M9.5 6 7.5 3.5M14.5 6l2-2.5M12 17.5v3" />
    </>
  ),
  fly: (
    <>
      <path d="M12 9.5c-1.9 0-3 1.5-3 3.4s1.1 3.4 3 3.4 3-1.5 3-3.4-1.1-3.4-3-3.4Z" />
      <path d="M9.4 10.2C7.2 8.4 4 8 3.2 10c-.8 2 1.4 3.7 5.2 3.2" />
      <path d="M14.6 10.2C16.8 8.4 20 8 20.8 10c.8 2-1.4 3.7-5.2 3.2" />
      <path d="M12 9.5V6M10.5 6.5 12 5l1.5 1.5" />
    </>
  ),
  rodent: (
    <>
      <path d="M5 15.5c0-3 2.4-5.5 5.4-5.5 2.4 0 4.1 1.4 4.8 3.3" />
      <path d="M15.2 13.3h2.3a2.5 2.5 0 0 1 0 5h-7.9A4.6 4.6 0 0 1 5 13.7" />
      <path d="M9.6 8.2a1.7 1.7 0 1 1 2.6-1.9" />
      <path d="M11.5 16.5v1.8" />
    </>
  ),
  spray: (
    <>
      <path d="M9 9h5.5a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 14.5 21H11a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 11 9" />
      <path d="M10.5 9V5.5h3V9M13.5 5.5V3h2.5" />
      <path d="M20 4.5h1.5M20 7.5h1.5M20 10.5h1.5" />
    </>
  ),
  check: <path d="m20 6.5-11 11-5-5" />,
  phone: (
    <path d="M7 3.5h3l1.6 4-2.1 1.4a12.5 12.5 0 0 0 5.6 5.6l1.4-2.1 4 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 5 5.7 2 2 0 0 1 7 3.5Z" />
  ),
  whatsapp: (
    <>
      <path d="M12 3.8a8.2 8.2 0 0 0-7 12.4L4 20.2l4.2-1.1A8.2 8.2 0 1 0 12 3.8Z" />
      <path d="M9.2 9.1c0 3 2.5 5.4 5.4 5.4.6 0 1.1-.5 1.1-1.1l-1.6-.8-.8.9a5.3 5.3 0 0 1-2.2-2.2l.9-.8-.8-1.6c-.6 0-1.1.5-1.1 1.1" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  arrow: <path d="M19 12H5M11 19l-7-7 7-7" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s6.5-5.4 6.5-10.2A6.5 6.5 0 0 0 5.5 10.8C5.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.4" />
    </>
  ),
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.4 6.4l2.8 2.8M14.8 14.8l2.8 2.8M17.6 6.4l-2.8 2.8M9.2 14.8l-2.8 2.8" />,
  layers: (
    <>
      <path d="m12 3.5 8.5 4.3-8.5 4.2-8.5-4.2L12 3.5Z" />
      <path d="m3.5 12 8.5 4.2 8.5-4.2" />
      <path d="m3.5 16.2 8.5 4.3 8.5-4.3" />
    </>
  ),
  clipboard: (
    <>
      <rect x="6" y="4.5" width="12" height="16" rx="2.5" />
      <path d="M9.5 4.5V3.2h5v1.3M9 10h6M9 14h4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.5" r="3" />
      <path d="M3.8 19.2a5.2 5.2 0 0 1 10.4 0" />
      <path d="M16 5.8a2.8 2.8 0 0 1 0 5.4M17.2 14.4a4.4 4.4 0 0 1 3 4.4" />
    </>
  ),
}

/**
 * أيقونات SVG داخلية (بدون مكتبات خارجية).
 */
export default function Icon({ name, className = 'size-5', strokeWidth = 1.6 }) {
  const content = paths[name]
  if (!content) return null

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {content}
    </svg>
  )
}
