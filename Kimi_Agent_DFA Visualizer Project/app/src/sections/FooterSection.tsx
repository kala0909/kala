import { Link } from 'react-router-dom';

const footerLinks = [
  { to: '/simulator', label: 'Simulator' },
  { to: '/examples', label: 'Examples' },
  { to: '/learn', label: 'Learn' },
];

export default function FooterSection() {
  return (
    <footer className="py-10 px-4 md:px-8" style={{ borderTop: '1px solid var(--color-border)' }}>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-1 mb-4">
          <span className="font-mono text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            DFA Visualizer
          </span>
          <span className="text-xs font-semibold -mt-2" style={{ color: 'var(--color-text-primary)' }}>*</span>
        </div>

        <div className="flex flex-wrap gap-6 mb-4">
          {footerLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className="text-xs no-underline transition-colors"
              style={{ color: 'var(--color-text-secondary)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--color-text-primary)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
          Built for Theory of Computation students. Open source on{' '}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline"
            style={{ color: 'var(--color-link)' }}
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
