import { useRef } from 'react';
import { usePhaseReveal } from './usePhaseReveal.js';

// Backing cards are decorative only. The current step is the only content
// in the stack, so there are no hidden controls or duplicate reading order.
function AnimatedFront({ phase, children }) {
  const front = useRef(null);
  usePhaseReveal(front, phase, { depth: phase });
  return <div ref={front} className="kelvin-lesson-stack-front">{children}</div>;
}

export default function LessonCardStack({ step, total = 3, animate = true, children }) {
  const remaining = Math.max(0, Math.min(2, total - step - 1));
  return (
    <div className="kelvin-lesson-stack" data-remaining={remaining}>
      {animate ? <AnimatedFront phase={step}>{children}</AnimatedFront>
        : <div className="kelvin-lesson-stack-front">{children}</div>}
    </div>
  );
}
