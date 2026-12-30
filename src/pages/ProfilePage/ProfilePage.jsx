import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { TornFrame } from '../../components/TornFrame/TornFrame.jsx';
import styles from './ProfilePage.module.css';

export function ProfilePage() {
  const { onboarding, setNickname, preferences, answeredCount } = useApp();
  const { user, signOut } = useAuth();
  const [previewMode, setPreviewMode] = useState('classic'); // 'classic' | 'blind'

  const activeDealbreakers = Object.entries(preferences.dealbreakers).filter(
    ([, val]) => val?.selected
  );

  const nick = onboarding.nickname || 'paper_moth';

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <InkButton to="/safety" variant="secondary" size="sm" icon="shield">
            Safety
          </InkButton>
          <InkButton to="/onboarding" variant="ghost" size="sm">
            Edit 40 ({answeredCount})
          </InkButton>
          {user ? (
            <InkButton variant="ghost" size="sm" onClick={signOut}>
              Sign out
            </InkButton>
          ) : (
            <InkButton to="/auth" variant="ghost" size="sm" icon="lock">
              Sign in
            </InkButton>
          )}
        </div>
      </header>

      <SpeechTag icon="scissors" redDot shiver={false}>
        Your collage page
      </SpeechTag>
      <h1 className={styles.title}>How people see your sheet.</h1>

      {/* Live Blind vs Classic preview toggle */}
      <div className={styles.previewBar} aria-label="Preview profile mode">
        <span className={styles.stamp}>Preview as:</span>
        <Chip
          label="Classic view"
          icon="camera"
          selected={previewMode === 'classic'}
          redDot={previewMode === 'classic'}
          onClick={() => setPreviewMode('classic')}
        />
        <Chip
          label="Blind view"
          icon="eye-off"
          selected={previewMode === 'blind'}
          redDot={previewMode === 'blind'}
          onClick={() => setPreviewMode('blind')}
        />
      </div>

      <div className={styles.grid}>
        <TornFrame
          variant="vinyl_balcony"
          caption={previewMode === 'blind' ? `${nick} · hidden till untied` : `${nick} · photo visible`}
          stamp={previewMode === 'blind' ? 'Behind curtain' : 'Classic Mode'}
          locked={previewMode === 'blind'}
          seed="my-profile-frame"
          tilt={-1.4}
        />

        <div className={styles.stickyStack}>
          <InkCard seed="my-nick-note" attachment="tape" tilt={1.2}>
            <span className={styles.stamp}>
              {previewMode === 'blind' ? 'Shown in Blind Mode' : 'Handle / nickname'}
            </span>
            <label htmlFor="profile-nick" className="sr-only">
              Edit nickname
            </label>
            <input
              id="profile-nick"
              type="text"
              maxLength={24}
              value={nick}
              onChange={(e) => setNickname(e.target.value)}
              className={styles.nickInput}
            />
            <p className={styles.stamp} style={{ marginTop: '0.45rem' }}>
              {answeredCount} of 40 questionnaire cards saved locally.
            </p>
          </InkCard>

          <InkCard seed="my-sticky-1" tone="shade" attachment="pin" tilt={-1.1}>
            <span className={styles.stamp}>Sticky note</span>
            <p className={styles.noteTitle}>
              &ldquo;Low-pressure coffee, rain walks, and zero overhead lighting.&rdquo;
            </p>
          </InkCard>

          <InkCard seed="my-stamps" attachment="tape" tilt={0.9}>
            <span className={styles.stamp}>Stamped dealbreakers</span>
            {activeDealbreakers.length === 0 ? (
              <p className={styles.stamp} style={{ marginTop: '0.5rem' }}>
                None set yet — everything stays wide open.
              </p>
            ) : (
              <div className={styles.chipRow}>
                {activeDealbreakers.map(([id, val]) => (
                  <Chip
                    key={id}
                    label={id.replace(/_/g, ' ')}
                    selected={!val.soft}
                    soft={val.soft}
                    interactive={false}
                  />
                ))}
              </div>
            )}
            <div style={{ marginTop: '1rem' }}>
              <InkButton to="/preferences" variant="secondary" size="sm" icon="sliders">
                Adjust stamps
              </InkButton>
            </div>
          </InkCard>
        </div>
      </div>
    </main>
  );
}
