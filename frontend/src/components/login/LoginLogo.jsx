import React from 'react';

export function LoginLogo({ className = '' }) {
  return (
    <img
      src={`${process.env.PUBLIC_URL}/logo-6.svg`}
      alt="Markaz Al Salam Academy"
      className={`h-auto w-full max-w-[320px] object-contain object-left ${className}`}
      decoding="async"
    />
  );
}
