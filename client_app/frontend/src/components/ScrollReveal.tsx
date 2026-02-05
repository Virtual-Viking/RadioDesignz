'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  duration?: number;
  className?: string;
}

/**
 * ScrollReveal Component
 * 
 * Animates children elements as they scroll into view.
 * Similar to the animations used on GreenClover website.
 * 
 * @example
 * <ScrollReveal direction="up" delay={0.2}>
 *   <h1>This will fade in from bottom</h1>
 * </ScrollReveal>
 */
export default function ScrollReveal({
  children,
  delay = 0,
  direction = 'up',
  duration = 0.6,
  className = '',
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  // Calculate initial position based on direction
  const getInitialPosition = () => {
    if (shouldReduceMotion) return { opacity: 1, y: 0, x: 0 };
    
    switch (direction) {
      case 'up':
        return { opacity: 0, y: 50, x: 0 };
      case 'down':
        return { opacity: 0, y: -50, x: 0 };
      case 'left':
        return { opacity: 0, y: 0, x: 50 };
      case 'right':
        return { opacity: 0, y: 0, x: -50 };
      default:
        return { opacity: 0, y: 50, x: 0 };
    }
  };

  const variants = {
    hidden: getInitialPosition(),
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.25, 0.25, 0, 1], // Smooth easing curve
      },
    },
  };

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
      variants={variants}
      className={className}
    >
      {children}
    </motion.div>
  );
}
