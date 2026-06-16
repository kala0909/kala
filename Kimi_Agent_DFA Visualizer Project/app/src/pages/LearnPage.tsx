import { useState, useEffect, useRef, useCallback } from 'react';
import { useIsTablet } from '@/hooks/useMediaQuery';

const sections = [
  { id: 'formal-definition', label: 'Formal Definition' },
  { id: 'components', label: 'Components' },
  { id: 'transition-function', label: 'Transition Function' },
  { id: 'key-properties', label: 'Key Properties' },
  { id: 'notation-guide', label: 'Notation Guide' },
  { id: 'example-walkthrough', label: 'Example Walkthrough' },
  { id: 'further-reading', label: 'Further Reading' },
];

function TableOfContents({
  activeSection,
  onNavigate,
}: {
  activeSection: string;
  onNavigate: (id: string) => void;
}) {
  const isTablet = useIsTablet();
  const [open, setOpen] = useState(false);

  if (isTablet) {
    return (
      <div className="mb-6">
        <button
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold"
          style={{
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-primary)',
          }}
          onClick={() => setOpen(!open)}
        >
          <span>Contents</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {open && (
          <div
            className="py-1"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border)',
              borderTop: 'none',
            }}
          >
            {sections.map(s => (
              <button
                key={s.id}
                className="block w-full text-left px-4 py-2.5 text-sm transition-all"
                style={{
                  color: activeSection === s.id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  fontWeight: activeSection === s.id ? 600 : 400,
                  borderLeft: activeSection === s.id ? '2px solid var(--color-border-focus)' : '2px solid transparent',
                  paddingLeft: activeSection === s.id ? '14px' : '16px',
                }}
                onClick={() => { onNavigate(s.id); setOpen(false); }}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <nav className="sticky top-16 self-start w-60 flex-shrink-0">
      <div className="text-[11px] font-medium uppercase tracking-wider mb-4" style={{ color: 'var(--color-text-secondary)' }}>
        Contents
      </div>
      <div className="space-y-0.5">
        {sections.map(s => (
          <button
            key={s.id}
            className="block w-full text-left text-xs py-2 px-3 transition-all"
            style={{
              color: activeSection === s.id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              fontWeight: activeSection === s.id ? 600 : 400,
              borderLeft: activeSection === s.id ? '2px solid var(--color-border-focus)' : '2px solid transparent',
            }}
            onClick={() => onNavigate(s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export default function LearnPage() {
  const [activeSection, setActiveSection] = useState(sections[0].id);
  const contentRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());

  const setSectionRef = useCallback((id: string, el: HTMLElement | null) => {
    if (el) {
      sectionRefs.current.set(id, el);
    }
  }, []);

  // Scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 120;
      let current = sections[0].id;
      for (const section of sections) {
        const el = sectionRefs.current.get(section.id);
        if (el && el.offsetTop <= scrollPos) {
          current = section.id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateTo = (id: string) => {
    const el = sectionRefs.current.get(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollTo = (id: string) => {
    navigateTo(id);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="px-4 md:px-8 py-10 md:py-16" style={{ backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="max-w-3xl mx-auto text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Theory of DFA
          </h1>
          <p className="mt-3 text-sm max-w-xl" style={{ color: 'var(--color-text-secondary)' }}>
            A concise reference for Deterministic Finite Automata — formal definitions, notation, and key concepts for Theory of Computation students.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 md:px-8 py-10">
        <div className="max-w-5xl mx-auto flex gap-8">
          <TableOfContents activeSection={activeSection} onNavigate={scrollTo} />

          <div ref={contentRef} className="flex-1 min-w-0 max-w-3xl">
            {/* Formal Definition */}
            <section ref={el => setSectionRef('formal-definition', el)} id="formal-definition" className="mb-12">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Formal Definition</h2>
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-primary)' }}>
                A Deterministic Finite Automaton (DFA) is formally defined as a 5-tuple:
              </p>
              <div
                className="font-mono text-sm p-4 mb-4"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                M = (Q, Σ, δ, q₀, F)
              </div>
              <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-text-primary)' }}>
                Where:
              </p>
              <ul className="space-y-2 mb-4">
                {[
                  { term: 'Q', desc: 'is a finite set of states' },
                  { term: 'Σ', desc: '(sigma) is a finite set of input symbols called the alphabet' },
                  { term: 'δ', desc: '(delta) is the transition function: Q × Σ → Q' },
                  { term: 'q₀', desc: 'is the initial state, where q₀ ∈ Q' },
                  { term: 'F', desc: 'is the set of accepting (or final) states, where F ⊆ Q' },
                ].map(item => (
                  <li key={item.term} className="text-sm flex items-start gap-2" style={{ color: 'var(--color-text-primary)' }}>
                    <span className="font-mono font-semibold min-w-[24px]">{item.term}</span>
                    <span>{item.desc}</span>
                  </li>
                ))}
              </ul>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                The automaton reads an input string one symbol at a time, transitioning from state to state according to δ. If, after consuming the entire string, the automaton is in a state belonging to F, the string is <strong>accepted</strong>; otherwise, it is <strong>rejected</strong>.
              </p>
            </section>

            {/* Components */}
            <section ref={el => setSectionRef('components', el)} id="components" className="mb-12">
              <h2 className="text-2xl font-semibold mb-6" style={{ color: 'var(--color-text-primary)' }}>Components</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>States (Q)</h3>
                  <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-text-primary)' }}>
                    The set of all possible configurations the automaton can be in. States are typically denoted by q₀, q₁, q₂, ... or given descriptive names. In the DFA Visualizer, states are represented as circles on the canvas.
                  </p>
                  <ul className="space-y-1.5 pl-4">
                    {[
                      'Every DFA has at least one state',
                      'Exactly one state is designated as the start state (q₀)',
                      'Any number of states (including zero) can be accepting states',
                      'The number of states is always finite',
                    ].map((item, i) => (
                      <li key={i} className="text-sm flex items-start gap-2" style={{ color: 'var(--color-text-primary)' }}>
                        <span className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--color-text-secondary)' }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Alphabet (Σ)</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    A finite set of symbols that the automaton can read as input. Common alphabets include:
                  </p>
                  <ul className="space-y-1 mt-2 pl-4">
                    {[
                      'Binary: Σ = {0, 1}',
                      'Lowercase letters: Σ = {a, b}',
                      'DNA bases: Σ = {A, C, G, T}',
                    ].map((item, i) => (
                      <li key={i} className="text-sm font-mono" style={{ color: 'var(--color-text-secondary)' }}>{item}</li>
                    ))}
                  </ul>
                  <p className="text-sm leading-relaxed mt-2" style={{ color: 'var(--color-text-primary)' }}>
                    The alphabet is implicitly defined by the symbols used on transitions.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Start State (q₀)</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    The unique state where the automaton begins processing any input string. In state diagrams, the start state is indicated by an incoming arrow (→) with no source. In the DFA Visualizer, the start state has a blue fill and a start arrow marker.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Accepting States (F)</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    The subset of states that indicate successful recognition of an input string. If the automaton ends in an accepting state after reading the entire input, the string is accepted. In diagrams, accepting states are shown with a <strong>double circle</strong>. In the DFA Visualizer, accepting states have a double-ring border.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Transition Function (δ)</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    The rules that govern how the automaton moves between states. Written as δ(q, a) = p, meaning: "when in state q reading symbol a, move to state p." See the Transition Function section below for more detail.
                  </p>
                </div>
              </div>
            </section>

            {/* Transition Function */}
            <section ref={el => setSectionRef('transition-function', el)} id="transition-function" className="mb-12">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Transition Function</h2>
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-primary)' }}>
                The transition function <span className="font-mono">δ: Q × Σ → Q</span> defines the behavior of the DFA. For every state and every input symbol, it specifies exactly one next state.
              </p>

              <div
                className="font-mono text-sm p-4 mb-4"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                δ(q, a) = p
              </div>
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-primary)' }}>
                Read as: "In state q, upon reading symbol a, transition to state p."
              </p>

              <h3 className="text-base font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>Tabular Form</h3>
              <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-text-primary)' }}>
                The transition function is commonly represented as a table:
              </p>
              <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm" style={{ maxWidth: '400px', border: '1px solid var(--color-border)' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                      <th className="text-left px-3 py-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>State</th>
                      <th className="text-left px-3 py-2 text-xs font-medium font-mono" style={{ color: 'var(--color-text-secondary)' }}>a</th>
                      <th className="text-left px-3 py-2 text-xs font-medium font-mono" style={{ color: 'var(--color-text-secondary)' }}>b</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { state: '→ q₀', a: 'q₁', b: 'q₀' },
                      { state: 'q₁', a: 'q₁', b: 'q₂' },
                      { state: '* q₂', a: 'q₁', b: 'q₀' },
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td className="px-3 py-2 font-mono" style={{ color: 'var(--color-text-primary)' }}>{row.state}</td>
                        <td className="px-3 py-2 font-mono" style={{ color: 'var(--color-text-primary)' }}>{row.a}</td>
                        <td className="px-3 py-2 font-mono" style={{ color: 'var(--color-text-primary)' }}>{row.b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs mb-4" style={{ color: 'var(--color-text-tertiary)' }}>
                The arrow (→) marks the start state. The asterisk (*) marks accepting states.
              </p>

              <h3 className="text-base font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>Extended Transition Function</h3>
              <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-text-primary)' }}>
                The transition function can be extended to process entire strings, denoted <span className="font-mono">δ̂</span> (delta-hat):
              </p>
              <ul className="space-y-2 pl-4 mb-4">
                <li className="text-sm font-mono" style={{ color: 'var(--color-text-primary)' }}>
                  δ̂(q, ε) = q &nbsp;<span style={{ color: 'var(--color-text-secondary)' }}>(empty string, stay in current state)</span>
                </li>
                <li className="text-sm font-mono" style={{ color: 'var(--color-text-primary)' }}>
                  δ̂(q, wa) = δ(δ̂(q, w), a) &nbsp;<span style={{ color: 'var(--color-text-secondary)' }}>(process string w, then symbol a)</span>
                </li>
              </ul>

              <div
                className="p-4 text-sm"
                style={{
                  backgroundColor: 'rgba(15, 98, 254, 0.05)',
                  borderLeft: '3px solid var(--color-border-focus)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <strong>Determinism constraint:</strong> For a DFA, δ must be a <strong>total function</strong> — every (state, symbol) pair must map to exactly one state. This is what makes the automaton "deterministic."
              </div>
            </section>

            {/* Key Properties */}
            <section ref={el => setSectionRef('key-properties', el)} id="key-properties" className="mb-12">
              <h2 className="text-2xl font-semibold mb-6" style={{ color: 'var(--color-text-primary)' }}>Key Properties</h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Determinism</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    At every step, the DFA has exactly one possible next state. There are no choices, no randomness, and no epsilon (ε) transitions. This determinism makes DFAs predictable and easy to simulate — for any given input string, there is exactly one computation path.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Completeness</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    The transition function must be defined for all (state, symbol) pairs. In practice, missing transitions are often treated as implicit transitions to a <strong>trap state</strong> (or dead state) — a non-accepting state with self-loops on all symbols.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Finiteness</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    A DFA has a finite number of states. This finite memory is what distinguishes regular languages (recognized by DFAs) from more complex language classes. The DFA cannot count arbitrarily high or maintain an unbounded history.
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>Language Recognition</h3>
                  <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--color-text-primary)' }}>
                    The set of all strings accepted by a DFA M is called the <strong>language of M</strong>, denoted L(M). Formally:
                  </p>
                  <div
                    className="font-mono text-sm p-4"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    L(M) = {'{'} w ∈ Σ* | δ̂(q₀, w) ∈ F {'}'}
                  </div>
                  <p className="text-sm leading-relaxed mt-3" style={{ color: 'var(--color-text-secondary)' }}>
                    Read as: "The language of M is the set of all strings w over alphabet Σ such that the extended transition function from the start state q₀ on input w ends in an accepting state."
                  </p>
                </div>
              </div>
            </section>

            {/* Notation Guide */}
            <section ref={el => setSectionRef('notation-guide', el)} id="notation-guide" className="mb-12">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Notation Guide</h2>
              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-secondary)' }}>
                A reference table of common symbols and notation used in automata theory:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm" style={{ border: '1px solid var(--color-border)' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                      <th className="text-left px-4 py-2.5 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Symbol</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Name</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { sym: 'Q', name: 'Capital Q', meaning: 'Set of all states' },
                      { sym: 'Σ', name: 'Capital Sigma', meaning: 'Input alphabet' },
                      { sym: 'δ', name: 'Lowercase Delta', meaning: 'Transition function' },
                      { sym: 'q₀', name: 'q-zero', meaning: 'Start (initial) state' },
                      { sym: 'F', name: 'Capital F', meaning: 'Set of accepting states' },
                      { sym: 'ε', name: 'Epsilon', meaning: 'Empty string' },
                      { sym: 'Σ*', name: 'Sigma-star', meaning: 'Set of all strings over Σ (Kleene star)' },
                      { sym: '∈', name: 'Element of', meaning: 'Set membership' },
                      { sym: '⊆', name: 'Subset of', meaning: 'Subset relation' },
                      { sym: '→', name: 'Arrow', meaning: 'Transition' },
                      { sym: 'L(M)', name: 'L of M', meaning: 'Language recognized by automaton M' },
                      { sym: 'δ̂', name: 'Delta-hat', meaning: 'Extended transition function' },
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td className="px-4 py-2.5 font-mono text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{row.sym}</td>
                        <td className="px-4 py-2.5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>{row.name}</td>
                        <td className="px-4 py-2.5 text-sm" style={{ color: 'var(--color-text-primary)' }}>{row.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Example Walkthrough */}
            <section ref={el => setSectionRef('example-walkthrough', el)} id="example-walkthrough" className="mb-12">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Example Walkthrough</h2>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Tracing the string "abba" through a DFA</h3>

              <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--color-text-primary)' }}>
                This walkthrough demonstrates how a DFA processes an input string step by step. Consider the DFA that accepts strings ending with "ab":
              </p>

              <div className="space-y-1 mb-4 font-mono text-sm" style={{ color: 'var(--color-text-primary)' }}>
                <div>States: Q = {'{'}q₀, q₁, q₂{'}'}</div>
                <div>Alphabet: Σ = {'{'}a, b{'}'}</div>
                <div>Start: q₀</div>
                <div>Accept: F = {'{'}q₂{'}'}</div>
              </div>

              <div className="overflow-x-auto mb-6">
                <table className="w-full text-sm" style={{ maxWidth: '400px', border: '1px solid var(--color-border)' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                      <th className="text-left px-3 py-2 text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>State</th>
                      <th className="text-left px-3 py-2 text-xs font-medium font-mono" style={{ color: 'var(--color-text-secondary)' }}>a</th>
                      <th className="text-left px-3 py-2 text-xs font-medium font-mono" style={{ color: 'var(--color-text-secondary)' }}>b</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { state: '→ q₀', a: 'q₁', b: 'q₀' },
                      { state: 'q₁', a: 'q₁', b: 'q₂' },
                      { state: '* q₂', a: 'q₁', b: 'q₀' },
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td className="px-3 py-2 font-mono">{row.state}</td>
                        <td className="px-3 py-2 font-mono">{row.a}</td>
                        <td className="px-3 py-2 font-mono">{row.b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h4 className="text-base font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>Trace of "abba"</h4>
              <div className="space-y-2 mb-6">
                {[
                  { label: 'Initial', text: 'Current state = q₀, Remaining input = "abba"' },
                  { label: 'Step 1', text: 'Read \'a\'. δ(q₀, a) = q₁. Move to q₁. Remaining = "bba"' },
                  { label: 'Step 2', text: 'Read \'b\'. δ(q₁, b) = q₂. Move to q₂. Remaining = "ba"' },
                  { label: 'Step 3', text: 'Read \'b\'. δ(q₂, b) = q₀. Move to q₀. Remaining = "a"' },
                  { label: 'Step 4', text: 'Read \'a\'. δ(q₀, a) = q₁. Move to q₁. Remaining = ""' },
                ].map((step, i) => (
                  <div key={i} className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    <strong>{step.label}:</strong> {step.text}
                  </div>
                ))}
                <div className="text-sm font-semibold" style={{ color: 'var(--color-error)' }}>
                  Final: q₁ ∉ F. <strong>Result: Rejected.</strong>
                </div>
              </div>

              <h4 className="text-base font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>Now try "aab"</h4>
              <div className="space-y-2">
                {[
                  { label: 'Initial', text: 'q₀, "aab"' },
                  { label: 'Step 1', text: '\'a\' → q₁, "ab"' },
                  { label: 'Step 2', text: '\'a\' → q₁, "b"' },
                  { label: 'Step 3', text: '\'b\' → q₂, ""' },
                ].map((step, i) => (
                  <div key={i} className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    <strong>{step.label}:</strong> {step.text}
                  </div>
                ))}
                <div className="text-sm font-semibold" style={{ color: 'var(--color-success)' }}>
                  Final: q₂ ∈ F. <strong>Result: Accepted!</strong>
                </div>
              </div>
            </section>

            {/* Further Reading */}
            <section ref={el => setSectionRef('further-reading', el)} id="further-reading" className="mb-12">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Further Reading</h2>
              <ol className="space-y-4">
                {[
                  {
                    title: 'Hopcroft, Motwani, Ullman — "Introduction to Automata Theory, Languages, and Computation"',
                    desc: 'The standard textbook for Theory of Computation courses. Chapters 1–3 cover DFAs in depth.',
                  },
                  {
                    title: 'Sipser — "Introduction to the Theory of Computation"',
                    desc: 'A more concise treatment with excellent intuitive explanations. Chapter 1 covers finite automata.',
                  },
                  {
                    title: 'Kozen — "Automata and Computability"',
                    desc: 'A rigorous, proof-oriented approach. Good for graduate-level study.',
                  },
                  {
                    title: 'MIT OpenCourseWare — 18.404J Theory of Computation',
                    desc: 'Free lecture videos and notes covering the entire TOC curriculum.',
                  },
                ].map((item, i) => (
                  <li key={i} className="text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    <span className="font-mono text-xs mr-2" style={{ color: 'var(--color-text-secondary)' }}>{i + 1}.</span>
                    <strong>{item.title}</strong>
                    <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>{item.desc}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
