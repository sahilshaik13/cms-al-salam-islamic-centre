import React from 'react';
import { useViewport } from '@/contexts/ViewportContext';
import { DesktopShell } from '@/components/desktop/layout/DesktopShell';
import { MobileShell } from '@/components/mobile/layout/MobileShell';

/** Renders the right shell based on viewport. Pages inside the shell still
 *  branch desktop/mobile via this same pattern at the page level. */
export const AdaptiveShell = () => {
  const { isMobile } = useViewport();
  return isMobile ? <MobileShell /> : <DesktopShell />;
};
