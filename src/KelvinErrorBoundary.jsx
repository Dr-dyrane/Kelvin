import { Component, useRef } from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { useIso } from './appHooks.js';

function RecoveryScreen({ T, onRetry }) {
  const heading = useRef(null);
  useIso(() => { heading.current?.focus(); }, []);
  return <main className={`min-h-[100dvh] grid place-items-center px-4 py-8 ${T.bg}`}>
    <section className={`min-w-0 w-full max-w-sm rounded-[32px] p-5 space-y-3 text-center ${T.canvasCard}`}
      aria-labelledby="kelvin-recovery-title">
      <span aria-hidden="true" className={`size-12 grid place-items-center mx-auto rounded-full ${T.C.red.soft}`}>
        <ShieldAlert size={22} />
      </span>
      <h1 ref={heading} tabIndex={-1} id="kelvin-recovery-title" className="kelvin-type-title">Kelvin couldn’t open this screen</h1>
      <p className={`kelvin-type-callout ${T.sub}`}>Try again, or reload the app. Neither action clears your saved progress.</p>
      <button type="button" onClick={onRetry} className={`min-h-11 w-full rounded-full px-3 py-2 flex items-center justify-center gap-2 kelvin-type-label kelvin-choice-press ${T.primary}`}>
        <RotateCcw size={16} aria-hidden="true" className="shrink-0" />Try again
      </button>
      <button type="button" onClick={() => window.location.reload()}
        className={`min-h-11 w-full rounded-full px-3 py-2 kelvin-type-label kelvin-choice-press ${T.chip}`}>Reload Kelvin</button>
    </section>
  </main>;
}

// A retry remounts the study view but leaves the saved state alone.
export default class KelvinErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <RecoveryScreen T={this.props.T} onRetry={() => this.setState({ failed: false })} />
      : this.props.children;
  }
}
