import { useRef, type ReactNode } from 'react';
import { useScrollAnimation } from '../../hooks/useScrollAnimation';
import { cn } from '../../lib/utils';

type AnimationDirection = 'up' | 'left' | 'right';

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: AnimationDirection;
}

const HIDDEN_TRANSFORM: Record<AnimationDirection, string> = {
  up: 'translate-y-6',
  left: '-translate-x-8',
  right: 'translate-x-8',
};

export function AnimatedSection({
  children,
  className,
  delay = 0,
  direction = 'up',
}: AnimatedSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isVisible = useScrollAnimation(sectionRef);

  return (
    <div
      ref={sectionRef}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        'motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out',
        isVisible
          ? 'opacity-100 translate-y-0 translate-x-0'
          : cn('opacity-0', HIDDEN_TRANSFORM[direction]),
        className
      )}
    >
      {children}
    </div>
  );
}

export default AnimatedSection;
