import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useIsMobile } from '@/hooks/useMediaQuery';

const navLinks = [
  { to: '/simulator', label: 'Simulator' },
  { to: '/examples', label: 'Examples' },
  { to: '/learn', label: 'Learn' },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-1 no-underline select-none">
      <span
        className="font-mono text-xl font-semibold tracking-tight"
        style={{ color: 'var(--color-text-primary)' }}
      >
        DFA
      </span>
      <span
        className="text-xs font-semibold -mt-2"
        style={{ color: 'var(--color-text-primary)' }}
      >
        *
      </span>
    </Link>
  );
}

function ThemeToggle() {
  const { isDark, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      className="flex items-center justify-center w-8 h-8 rounded-none transition-colors"
      style={{
        backgroundColor: 'transparent',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text-secondary)',
      }}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}

export default function NavigationBar() {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav
      className="sticky top-0 z-50 flex items-center justify-between px-4 md:px-6"
      style={{
        height: '48px',
        backgroundColor: 'var(--color-background)',
        borderBottom: '1px solid var(--color-border)',
      }}
    >
      <Logo />

      {isMobile ? (
        <>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex items-center justify-center w-8 h-8"
            style={{ color: 'var(--color-text-primary)' }}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
          {mobileMenuOpen && (
            <div
              className="fixed inset-x-0 top-12 z-50 p-4"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-3 text-sm font-semibold no-underline"
                  style={{
                    color: location.pathname === link.to ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                    fontWeight: location.pathname === link.to ? 600 : 400,
                  }}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                <ThemeToggle />
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="flex items-center gap-1">
          {navLinks.map(link => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className="relative px-3 py-1 text-sm no-underline transition-all"
                style={{
                  color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  fontWeight: isActive ? 600 : 400,
                }}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-3 right-3 h-0.5"
                    style={{ backgroundColor: 'var(--color-accent)' }}
                  />
                )}
              </Link>
            );
          })}
          <div className="ml-4" style={{ borderLeft: '1px solid var(--color-border)' }}>
            <div className="pl-4">
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
