import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LiveBackgroundDFA from '@/components/LiveBackgroundDFA';

export default function HeroSection() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const titleWords = 'Learn DFA Through Interactive Visualization'.split(' ');

  return (
    <section className="relative flex items-center justify-center overflow-hidden" style={{ minHeight: 'calc(100vh - 48px)' }}>
      {/* Background DFA animation */}
      <div className="absolute inset-0 pointer-events-none">
        <LiveBackgroundDFA />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-semibold leading-tight tracking-tight" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
          {titleWords.map((word, i) => (
            <span
              key={i}
              className="inline-block mr-[0.3em]"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(20px)',
                transition: `opacity 0.5s ease ${0.2 + i * 0.06}s, transform 0.5s ease ${0.2 + i * 0.06}s`,
              }}
            >
              {word}
            </span>
          ))}
        </h1>

        <p
          className="mt-5 text-base max-w-xl mx-auto"
          style={{
            color: 'var(--color-text-secondary)',
            opacity: visible ? 1 : 0,
            transition: 'opacity 0.5s ease 0.6s',
          }}
        >
          Build, test, and visualize Deterministic Finite Automata with an intuitive, interactive canvas. Perfect for students and educators.
        </p>

        <div
          className="flex items-center justify-center gap-4 mt-8 flex-wrap"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(12px)',
            transition: 'opacity 0.5s ease 0.8s, transform 0.5s ease 0.8s',
          }}
        >
          <Link
            to="/simulator"
            className="btn-primary inline-flex items-center gap-2 text-base px-6 py-3 no-underline"
          >
            Open Simulator
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
          <Link
            to="/simulator"
            className="btn-secondary text-base px-6 py-3 no-underline"
          >
            Try Demo
          </Link>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        style={{
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.5s ease 1s',
        }}
      >
        <div className="animate-bounce-gentle" style={{ color: 'var(--color-border)' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
    </section>
  );
}
