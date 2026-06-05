import React from 'react';
import { LOGIN_ASSETS } from '@/lib/assets';

export function LoginHero() {
  return (
    <div
      className="hidden lg:flex absolute inset-y-0 right-0 w-[50%] z-0 pointer-events-none overflow-hidden items-end justify-end bg-[#fbf9f3]"
      aria-hidden="true"
    >
      <img
        src={LOGIN_ASSETS.building}
        alt=""
        className="h-[100%] w-auto max-w-none"
        decoding="async"
      />
    </div>
  );
}
