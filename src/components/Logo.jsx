function Logo({ className = 'size-6' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-md bg-brand-600 text-white ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-2/3"
      >
        <path d="M3 12h4l3-8 4 16 3-8h4" />
      </svg>
    </span>
  );
}

export default Logo;
