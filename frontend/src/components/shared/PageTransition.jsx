import React, { useLayoutEffect, useRef } from 'react';
import { animated, config, useTransition } from '@react-spring/web';
import { motion } from 'framer-motion';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useLang } from '@/contexts/LangContext';

function getPathRank(pathname) {
  return pathname.split('/').filter(Boolean).length;
}

const slideSpring = {
  ...config.gentle,
  tension: 118,
  friction: 22,
  mass: 1.05,
  precision: 0.001,
};

/** Page transition wrapper — spring-based horizontal slide between routes. */
export const PageTransition = ({ children }) => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { dir } = useLang();
  const layoutDir = location.pathname.startsWith('/academy') ? 'ltr' : dir;

  const prevPathRef = useRef(location.pathname);
  const directionRef = useRef(1);
  const pageCacheRef = useRef(new Map());

  if (location.pathname !== prevPathRef.current) {
    const prevRank = getPathRank(prevPathRef.current);
    const nextRank = getPathRank(location.pathname);
    let nextDirection = 1;

    if (navigationType === 'POP') {
      nextDirection = -1;
    } else if (nextRank > prevRank) {
      nextDirection = 1;
    } else if (nextRank < prevRank) {
      nextDirection = -1;
    }

    if (layoutDir === 'rtl') nextDirection *= -1;
    directionRef.current = nextDirection;
  }

  pageCacheRef.current.set(location.pathname, children);

  useLayoutEffect(() => {
    prevPathRef.current = location.pathname;
  }, [location.pathname]);

  const direction = directionRef.current;

  const transitions = useTransition(location, {
    keys: (loc) => loc.pathname,
    from: { x: direction * 100, opacity: 0.94 },
    enter: { x: 0, opacity: 1 },
    leave: { x: direction * -100, opacity: 0.94 },
    config: slideSpring,
    exitBeforeEnter: false,
    initial: null,
  });

  return (
    <div className="page-transition-viewport relative w-full min-h-full overflow-x-hidden">
      {transitions((style, loc) => {
        const isCurrent = loc.pathname === location.pathname;

        return (
          <animated.div
            style={{
              opacity: style.opacity,
              transform: style.x.to((value) => `translate3d(${value}%, 0, 0)`),
              position: isCurrent ? 'relative' : 'absolute',
              top: isCurrent ? undefined : 0,
              left: 0,
              width: '100%',
              minHeight: '100%',
              zIndex: isCurrent ? 2 : 1,
              pointerEvents: isCurrent ? 'auto' : 'none',
              willChange: 'transform, opacity',
            }}
            className="page-shell"
          >
            {pageCacheRef.current.get(loc.pathname)}
          </animated.div>
        );
      })}
    </div>
  );
};

/** Auth routes (login, app selector) with the same slide transition. */
export function AuthTransitionLayout() {
  return (
    <PageTransition>
      <Outlet />
    </PageTransition>
  );
}

/** Soft fade-in for individual sections / cards. */
export const FadeIn = ({ children, delay = 0, y = 8, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay, ease: [0.22, 0.9, 0.3, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);
