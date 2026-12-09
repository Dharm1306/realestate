import React from 'react';

export function RollText({ text, className = '' }) {
  return (
    <span className={`roll-text ${className}`}>
      <span data-text={text}>{text}</span>
    </span>
  );
}
