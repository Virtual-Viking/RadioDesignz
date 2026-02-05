'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface FloatingAnimationProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  yOffset?: number;
}

/**
 * FloatingAnimation Component
 * 
 * Creates a smooth up and down floating animation, similar to the GreenClover website.
 */
export default function FloatingAnimation({
  children,
  delay = 0,
  duration = 3,
  yOffset = 20,
}: FloatingAnimationProps) {
  return (
    <motion.div
      animate={{
        y: [0, -yOffset, 0],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}
