import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import styles from './PreferencesPage.module.css';

const ITEMS = [
  { id: 'smoke_free', label: 'Smoke-free', icon: 'umbrella' },
  { id: 'cats_ok', label: 'Okay with pets', icon: 'heart' },
  { id: 'slow_burn', label: 'Slow burn pacing', icon: 'clock' },
  { id: 'no_small_talk', label: 'Skips empty small talk', icon: 'chat' },
  { id: 'wants_honesty', label: 'Clear intentions', icon: 'shield' },
  { id: 'spontaneous', label: 'Up for last-minute hangs', icon: 'dice' },
  { id: 'music_nerd', label: 'Cares about music', icon: 'music' },
  { id: 'quiet_mornings', label: 'Quiet mornings', icon: 'coffee' },
  { id: 'city_walk', label: 'Walkable first hangs', icon: 'pin' }
];

export function PreferencesPage() {
  const { preferences, toggleDealbreaker, toggleDealbreakerSoft } = useApp();

  const selectedCount = ITEMS.filter((it) => preferences.dealbreakers[it.id]?.selected).length;

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <InkButton to="/modes" variant="secondary" size="sm">
          Back to modes
        </InkButton>
      </header>

      <SpeechTag icon="sliders" redDot shiver={false}>
        Everything is optional · {selectedCount} picked
      </SpeechTag>
      <h1 className={styles.title}>Dealbreakers, without the brick wall.</h1>
      <p className={styles.lead}>
        Tap any chip to select it. Switch it to <strong>soft</strong> to mean &ldquo;prefer this,
        don&apos;t hide real humans over it,&rdquo; or <strong>must</strong> to actually filter.
      </p>

      <InkCard seed="prefs-sheet" attachment="tape" tilt={-0.6} shiver={false}>
        <div className={styles.list}>
          {ITEMS.map((item) => {
            const state = preferences.dealbreakers[item.id] || { selected: false, soft: true };
            return (
              <div
                key={item.id}
                className={`${styles.row} ${state.selected ? styles.rowSelected : ''}`}
              >
                <Chip
                  label={item.label}
                  icon={item.icon}
                  selected={state.selected}
                  soft={state.selected && state.soft}
                  seed={item.id}
                  onClick={() => toggleDealbreaker(item.id)}
                />
                {state.selected ? (
                  <button
                    type="button"
                    className={[
                      styles.softToggle,
                      state.soft ? styles.softActive : styles.softHard
                    ].join(' ')}
                    onClick={() => toggleDealbreakerSoft(item.id)}
                    aria-pressed={state.soft}
                  >
                    {state.soft ? 'soft' : 'must'}
                  </button>
                ) : (
                  <span className={styles.stamp}>skip</span>
                )}
              </div>
            );
          })}
        </div>

        <div className={styles.legend}>
          <span>
            <strong>Filled black pill</strong> = selected
          </span>
          <span>
            <strong>Soft</strong> = gentle nudge, still shows people outside it
          </span>
          <span>
            <strong>Must</strong> = firm boundary
          </span>
        </div>
      </InkCard>

      <div className={styles.actions}>
        <InkButton to="/blind" variant="primary">
          See Blind matches
        </InkButton>
        <InkButton to="/classic" variant="secondary">
          Browse Classic collage
        </InkButton>
      </div>
    </main>
  );
}
