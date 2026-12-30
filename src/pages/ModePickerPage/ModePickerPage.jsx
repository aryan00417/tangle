import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import styles from './ModePickerPage.module.css';

const MODES = [
  {
    key: 'blind',
    title: 'Blind Mode',
    icon: 'mask',
    route: '/blind',
    stamp: 'Curtain on',
    desc: 'Anonymous cards on a corkboard. Match on your 40 answers first; photos only open when both tap Untie.',
    tilt: -1.4
  },
  {
    key: 'classic',
    title: 'Classic Mode',
    icon: 'camera',
    route: '/classic',
    stamp: 'Collage feed',
    desc: 'Torn-frame photos plus voice notes, stickers, and lists. Send a thread directly to any piece you like.',
    tilt: 1.5
  },
  {
    key: 'roulette',
    title: 'Video Roulette',
    icon: 'phone',
    route: '/roulette',
    stamp: '18+ · consent first',
    desc: 'Spontaneous random calls that start paper-covered. Skip stays visible, report & block take one tap.',
    tilt: -0.9
  }
];

export function ModePickerPage() {
  const { preferences, toggleMode, onboarding } = useApp();
  const activeCount = Object.values(preferences.modes).filter(Boolean).length;

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <div className={styles.actions}>
          <InkButton to="/preferences" variant="secondary" size="sm" icon="sliders">
            Dealbreakers
          </InkButton>
        </div>
      </header>

      <SpeechTag icon="scissors" redDot shiver={false}>
        No rigid funnel · {activeCount} active today
      </SpeechTag>
      <h1 className={styles.title}>What are you in the mood for today?</h1>
      <p className={styles.lead}>
        Run Blind and Classic at the same time, pause either one whenever, or drop into Roulette
        later. Nothing locks you in{onboarding.nickname ? `, ${onboarding.nickname}` : ''}.
      </p>

      <div className={styles.grid}>
        {MODES.map((m, idx) => {
          const isOn = Boolean(preferences.modes[m.key]);
          return (
            <InkCard
              key={m.key}
              seed={`mode-pick-${m.key}`}
              attachment={idx === 1 ? 'pin' : 'tape'}
              tilt={m.tilt}
              tone={isOn ? 'bright' : 'paper'}
              className={idx === 1 ? styles.drop : ''}
            >
              <div className={styles.modeHead}>
                <Icon
                  name={m.icon}
                  size={22}
                  color={isOn ? 'var(--thread-line)' : 'var(--ink-muted)'}
                />
                <span className={styles.stamp}>{m.stamp}</span>
              </div>
              <h2 className={styles.modeName}>{m.title}</h2>
              <p className={styles.modeDesc}>{m.desc}</p>
              <div className={styles.actions}>
                <Chip
                  label={isOn ? 'Running' : 'Paused'}
                  selected={isOn}
                  redDot={isOn}
                  onClick={() => toggleMode(m.key)}
                />
                <InkButton to={m.route} variant={isOn ? 'primary' : 'secondary'} size="sm">
                  Open
                </InkButton>
              </div>
            </InkCard>
          );
        })}
      </div>

      <div className={styles.footerBar}>
        <span className={styles.stamp}>
          Tip: Blind and Classic can happily run together — different pools, one inbox.
        </span>
        <InkButton to="/preferences" variant="ink" icon="sliders">
          Set soft dealbreakers
        </InkButton>
      </div>
    </main>
  );
}
