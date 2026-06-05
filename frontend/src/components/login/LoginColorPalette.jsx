import React from 'react';

export function LoginColorPalette() {
  return (
    <div
      className="hidden lg:block absolute inset-y-0 left-0 z-0 w-[120px] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <img
        src={`${process.env.PUBLIC_URL}/colour-pallete.svg`}
        alt=""
        className="h-full w-full object-cover object-left"
        decoding="async"
      />
    </div>
  );
}
