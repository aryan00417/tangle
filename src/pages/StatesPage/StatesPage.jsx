import { Link } from 'react-router-dom';
import { StateMoment } from '../../components/StateMoment/StateMoment.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';

export function StatesPage() {
  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '1.5rem 1rem 7.5rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <Link
          to="/safety"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1.3rem',
            textDecoration: 'none'
          }}
        >
          <Knot size={28} state="tied" label="Back" />
          <span>← Safety</span>
        </Link>
        <SpeechTag shiver={false}>No spinners. No generic errors.</SpeechTag>
      </header>

      <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        <StateMoment kind="empty" actionLabel="Open Blind Mode" actionTo="/blind" />
        <StateMoment kind="loading" />
        <StateMoment kind="error" actionLabel="Go home" actionTo="/" />
      </div>
    </main>
  );
}
