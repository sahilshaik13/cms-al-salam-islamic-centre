import React, { createContext, useContext, useEffect, useState } from 'react';

const ViewportContext = createContext({ isMobile: false, width: 1024 });

export const ViewportProvider = ({ children }) => {
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobile = width < 1024;
  return (
    <ViewportContext.Provider value={{ isMobile, width }}>{children}</ViewportContext.Provider>
  );
};

export const useViewport = () => useContext(ViewportContext);
