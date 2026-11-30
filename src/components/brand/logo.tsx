const TICKET =
  "M14 8H50a10 10 0 0 1 10 10V26a6 6 0 0 0 0 12V46a10 10 0 0 1-10 10H14A10 10 0 0 1 4 46V38a6 6 0 0 0 0-12V18A10 10 0 0 1 14 8Z";
const LETTER = "M16 18h12a10 10 0 0 1 0 20h-6v8h-6ZM22 24v8h6a4 4 0 0 0 0-8Z";
const TEAR = "M46 14V25M46 39V50";

/** The PAMOJA mark: a ticket with a P and a gold tear line. Colors follow the theme tokens. */
function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <path className="logo-ticket" d={TICKET} />
      <path className="logo-letter" fillRule="evenodd" d={LETTER} />
      <path className="logo-tear" d={TEAR} />
    </svg>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      <span className="logo-word">PAMOJA</span>
    </span>
  );
}
