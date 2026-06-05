import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useLang } from '@/contexts/LangContext';

/** Page transition wrapper that smoothly slides horizontally between routes.
 * Direction respects RTL. Uses a soft tween for that "swipe between pages" feel. */
export const PageTransition = ({ children }) => {
  const location = useLocation();
  const { dir } = useLang();
  const xOff = dir === 'rtl' ? -24 : 24;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, x: xOff }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -xOff / 2 }}
        transition={{ duration: 0.32, ease: [0.22, 0.9, 0.3, 1] }}
        className="page-shell"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

/** Soft fade-in for individual sections / cards. */
export const FadeIn = ({ children, delay = 0, y = 8, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay, ease: [0.22, 0.9, 0.3, 1] }}
    className={className}
  >{children}</motion.div>
);
