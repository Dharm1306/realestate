import React from 'react';

export function ArrowRightIcon({ className = '' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="m20.78 12.531-6.75 6.75a.75.75 0 1 1-1.06-1.061l5.47-5.47H3.75a.75.75 0 1 1 0-1.5h14.69l-5.47-5.469a.75.75 0 1 1 1.06-1.061l6.75 6.75a.75.75 0 0 1 0 1.061"
      />
    </svg>
  );
}

export function NavChevronIcon({ className = '' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M17.566 9.431a.8.8 0 0 1 .005 1.131l-1.78 1.797c-.669.674-1.218 1.229-1.708 1.622-.51.41-1.034.712-1.665.792a3.3 3.3 0 0 1-.83 0c-.63-.08-1.154-.382-1.665-.792-.49-.393-1.04-.948-1.707-1.622l-1.781-1.797A.8.8 0 0 1 7.57 9.436L9.32 11.2c.71.716 1.195 1.205 1.606 1.535.398.32.648.424.866.452q.211.027.424 0c.219-.028.468-.133.866-.452.41-.33.897-.819 1.607-1.535l1.747-1.763a.8.8 0 0 1 1.131-.005"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ServicesArrowIcon({ className = '' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M3.315 10.996h16.623l-.884.707-8.084-8.135h2.526l8.261 8.337-8.286 8.337h-2.526l8.11-8.135.883.708H3.315z"
      />
    </svg>
  );
}

export function AiSparkleIcon({ className = 'ai-word-spark' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="ai-word-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="0.5" stopColor="#2563eb" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
      </defs>
      <path
        fill="url(#ai-word-grad)"
        d="M12 1.5c.5 4.9 2.2 8.6 9.5 10.5-7.3 1.9-9 5.6-9.5 10.5-.5-4.9-2.2-8.6-9.5-10.5C9.8 10.1 11.5 6.4 12 1.5Z"
      />
      <path
        fill="url(#ai-word-grad)"
        d="M19.5 1c.2 1.6.8 2.8 3 3.4-2.2.6-2.8 1.8-3 3.4-.2-1.6-.8-2.8-3-3.4 2.2-.6 2.8-1.8 3-3.4Z"
      />
    </svg>
  );
}

export function CloseModalIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" style={{ width: '2.4rem', height: '2.4rem' }} aria-hidden="true">
      <path
        fill="currentColor"
        d="M19.281 18.22a.75.75 0 1 1-1.061 1.061L12 13.061l-6.219 6.22A.75.75 0 1 1 4.72 18.22L10.94 12 4.72 5.781A.75.75 0 1 1 5.78 4.72l6.22 6.22 6.219-6.22A.75.75 0 1 1 19.28 5.78l-6.22 6.22z"
      />
    </svg>
  );
}
