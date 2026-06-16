import { useEffect, useRef, useState } from 'react';

const features = [
  {
    title: 'Visual Builder',
    description: 'Create DFA states and transitions with an intuitive drag-and-drop interface. Right-click for options, double-click to edit.',
    icon: (
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="20" cy="20" r="14" />
        <line x1="20" y1="12" x2="20" y2="28" />
        <line x1="12" y1="20" x2="28" y2="20" />
      </svg>
    ),
  },
  {
    title: 'Real-Time Simulation',
    description: 'Test strings against your automaton and see the path taken through each state. Visual feedback for every transition.',
    icon: (
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="20" cy="20" r="14" />
        <polygon points="17,14 25,20 17,26" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    title: 'Step-by-Step Mode',
    description: 'Watch each state transition in detail. Step forward and backward through the execution at your own pace.',
    icon: (
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="8" y1="12" x2="28" y2="12" />
        <line x1="8" y1="18" x2="22" y2="18" />
        <line x1="8" y1="24" x2="16" y2="24" />
        <line x1="30" y1="16" x2="30" y2="28" />
        <polyline points="26,24 30,28 34,24" />
      </svg>
    ),
  },
];

export default function FeaturesSection() {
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
    <section ref={sectionRef} className="py-20 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <h2
          className="text-3xl md:text-4xl font-semibold text-center mb-12"
          style={{ color: 'var(--color-text-primary)' }}
        >
          Everything you need to master DFA
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="card-surface transition-all duration-200 hover:-translate-y-0.5 group"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.5s ease ${i * 0.12}s, transform 0.5s ease ${i * 0.12}s`,
              }}
            >
              <div className="mb-4" style={{ color: 'var(--color-accent)' }}>
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
