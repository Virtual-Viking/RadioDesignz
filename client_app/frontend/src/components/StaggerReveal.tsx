'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ReactNode } from 'react';

interface StaggerRevealProps {
  children: ReactNode;
  staggerDelay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  className?: string;
}

/**
 * StaggerReveal Component
 * 
 * Animates multiple children with a stagger effect (one after another).
 * Perfect for lists, feature grids, or card layouts.
 * 
 * @example
 * <StaggerReveal staggerDelay={0.1}>
 *   {items.map(item => <div key={item.id}>{item.name}</div>)}
 * </StaggerReveal>
 */
export default function StaggerReveal({
  children,
  staggerDelay = 0.1,
  direction = 'up',
  className = '',
}: StaggerRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  const getInitialPosition = () => {
    if (shouldReduceMotion) return { opacity: 1, y: 0, x: 0 };
    
    switch (direction) {
      case 'up':
        return { opacity: 0, y: 30, x: 0 };
      case 'down':
        return { opacity: 0, y: -30, x: 0 };
      case 'left':
        return { opacity: 0, y: 0, x: 30 };
      case 'right':
        return { opacity: 0, y: 0, x: -30 };
      default:
        return { opacity: 0, y: 30, x: 0 };
    }
  };

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : staggerDelay,
      },
    },
  };

  const item = {
    hidden: getInitialPosition(),
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.5,
        ease: [0.25, 0.25, 0, 1],
      },
    },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
      className={className}
    >
      {Array.isArray(children)
        ? children.map((child, index) => (
            <motion.div key={index} variants={item}>
              {child}
            </motion.div>
          ))
        : children}
    </motion.div>
  );
}
