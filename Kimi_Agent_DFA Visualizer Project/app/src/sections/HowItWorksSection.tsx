import { useEffect, useRef, useState } from 'react';

const steps = [
  {
    number: '01',
    title: 'Build States',
    description: 'Add states to the canvas and arrange them. Mark one as the start state and others as accepting states.',
  },
  {
    number: '02',
    title: 'Define Transitions',
    description: 'Connect states with transitions labeled by input symbols. The app validates your DFA for correctness.',
  },
  {
    number: '03',
    title: 'Test Strings',
    description: 'Enter an input string and run the simulation. Watch as the automaton processes each symbol.',
  },
  {
    number: '04',
    title: 'Observe Results',
    description: 'See whether your string is accepted or rejected. Review the transition table and formal definition.',
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-20 px-4 md:px-8" style={{ backgroundColor: 'var(--color-surface)' }}>
      <div className="max-w-4xl mx-auto">
        <h2
          className="text-3xl md:text-4xl font-semibold text-center mb-16"
          style={{ color: 'var(--color-text-primary)' }}
        >
          How It Works
        </h2>

        <div className="relative">
          {/* Connecting line - desktop only */}
          <div
            className="hidden md:block absolute top-8 left-0 right-0 h-px"
            style={{
              backgroundColor: 'var(--color-border)',
              transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
              transformOrigin: 'left',
              transition: 'transform 0.6s ease 0.3s',
            }}
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-6">
            {steps.map((step, i) => (
              <div
                key={step.number}
                className="relative text-center"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                  transition: `opacity 0.5s ease ${i * 0.15}s, transform 0.5s ease ${i * 0.15}s`,
                }}
              >
                {/* Number circle */}
                <div
                  className="w-16 h-16 mx-auto mb-4 flex items-center justify-center font-mono text-2xl font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    border: '2px solid var(--color-border)',
                    color: 'var(--color-accent)',
                  }}
                >
                  {step.number}
                </div>
                <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
