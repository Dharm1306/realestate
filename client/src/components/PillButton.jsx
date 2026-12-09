import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from './Icons';

export function PillButton({
  children,
  to,
  href,
  onClick,
  variant = 'solid',
  className = '',
  type = 'button',
  showArrow = false,
  disabled = false,
  id,
}) {
  let variantClasses = 'button-round--primary';
  if (variant === 'outline') {
    variantClasses = 'button-round--secondary';
  } else if (variant === 'inversed' || variant === 'light') {
    variantClasses = 'button-round--primary button-round--inversed';
  } else if (variant === 'inversed-outline') {
    variantClasses = 'button-round--secondary button-round--inversed';
  }

  const label = typeof children === 'string' ? children : null;
  const inner = (
    <div className="button-round__content">
      {label ? (
        <div className="button-round__text">
          <span data-text={label}>{label}</span>
        </div>
      ) : (
        children
      )}
      {showArrow && (
        <span className="button-round__icon-after">
          <ArrowRightIcon />
        </span>
      )}
    </div>
  );

  const fullClass = `button-round ${variantClasses} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} id={id} className={fullClass}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} id={id} className={fullClass}>
        {inner}
      </a>
    );
  }

  return (
    <button type={type} id={id} onClick={onClick} disabled={disabled} className={fullClass}>
      {inner}
    </button>
  );
}
