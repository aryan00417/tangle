import { useState } from 'react';
import { Link } from 'react-router-dom';
import copyData from '../../data/copy.json';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useShiver } from '../../utils/shiver.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import styles from './SafetyPage.module.css';

export function SafetyPage() {
  const { safety, updateSafety, blockUser, unblockUser, submitReport, hub, setCustomCityLabel } =
    useApp();
  const { user, signOut } = useAuth();
  const { enabled, reducedMotion, toggle } = useShiver();
  const [blockDraft, setBlockDraft] = useState('');
  const [reportTarget, setReportTarget] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleBlock = (e) => {
    e.preventDefault();
    if (!blockDraft.trim()) return;
    blockUser(blockDraft);
    setBlockDraft('');
  };

  const handleReport = (e) => {
    e.preventDefault();
    if (!reportTarget.trim()) return;
    submitReport(reportTarget, reportReason);
    setFeedback(`Saved local report note for "${reportTarget.trim()}".`);
    setReportTarget('');
    setReportReason('');
  };

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <div className={styles.row}>
          <InkButton to="/states" variant="ghost" size="sm">
            Empty/Error views
          </InkButton>
          <InkButton to="/profile" variant="secondary" size="sm">
            Profile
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

      <SpeechTag icon="shield" redDot shiver={false}>
        Plain-spoken controls
      </SpeechTag>
      <h1 className={styles.title}>Safety &amp; settings.</h1>
      <p className={styles.lead}>{copyData.safety.intro}</p>

      <div className={styles.stack}>
        {/* Account pause & visibility */}
        <InkCard seed="safe-vis" attachment="tape" tilt={-0.7} shiver={false}>
          <h2 className={styles.sectionTitle}>Visibility &amp; pause</h2>
          <p className={styles.desc}>{copyData.safety.pauseCopy}</p>
          <div className={styles.row}>
            <Chip
              label={safety.paused ? 'Account paused' : 'Pause account'}
              icon="lock"
              selected={safety.paused}
              redDot={safety.paused}
              onClick={() => updateSafety({ paused: !safety.paused })}
            />
            <Chip
              label="Visible in Blind"
              icon="mask"
              selected={safety.blindVisible}
              onClick={() => updateSafety({ blindVisible: !safety.blindVisible })}
            />
            <Chip
              label="Visible in Classic"
              icon="camera"
              selected={safety.classicVisible}
              onClick={() => updateSafety({ classicVisible: !safety.classicVisible })}
            />
          </div>
        </InkCard>

        {/* Hide from people + Hub city + Shiver motion toggle */}
        <InkCard seed="safe-prefs" tone="paper" tilt={0.8} shiver={false}>
          <h2 className={styles.sectionTitle}>Hub city &amp; motion</h2>
          <p className={styles.desc}>
            Set the city label shown in The Hub, or pause Tangle&apos;s boiling-line shiver anytime.
          </p>
          <div className={styles.row} style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="city-input" className={styles.stamp}>
              Your city label
            </label>
            <input
              id="city-input"
              type="text"
              className={styles.input}
              placeholder="e.g. Eastside, Austin, Pune…"
              value={hub.customCityLabel}
              onChange={(e) => setCustomCityLabel(e.target.value)}
            />
          </div>

          <div className={styles.row}>
            <Chip
              label={
                reducedMotion
                  ? 'Shiver off (OS reduced motion)'
                  : enabled
                    ? 'Line boil shimmer: ON'
                    : 'Line boil shimmer: OFF'
              }
              selected={enabled}
              redDot={enabled}
              onClick={() => {
                if (!reducedMotion) toggle();
              }}
            />
          </div>
        </InkCard>

        {/* Hide from people & Block list */}
        <InkCard seed="safe-block" attachment="pin" tilt={-0.6} shiver={false}>
          <h2 className={styles.sectionTitle}>Block or hide from someone</h2>
          <p className={styles.desc}>{copyData.safety.hideCopy}</p>
          <form className={styles.row} onSubmit={handleBlock}>
            <label htmlFor="block-input" className="sr-only">
              Nickname or name to block
            </label>
            <input
              id="block-input"
              type="text"
              className={styles.input}
              placeholder="Enter nickname or name…"
              value={blockDraft}
              onChange={(e) => setBlockDraft(e.target.value)}
            />
            <InkButton type="submit" variant="secondary" size="sm">
              Block
            </InkButton>
          </form>

          {safety.blockedUsers.length > 0 ? (
            <div className={styles.list}>
              {safety.blockedUsers.map((name) => (
                <Chip
                  key={name}
                  label={`${name} (tap to unblock)`}
                  icon="x"
                  selected
                  onClick={() => unblockUser(name)}
                />
              ))}
            </div>
          ) : (
            <p className={styles.stamp} style={{ marginTop: '0.6rem' }}>
              Nobody blocked right now.
            </p>
          )}
        </InkCard>

        {/* Report */}
        <InkCard seed="safe-report" tone="shade" tilt={0.7} shiver={false}>
          <h2 className={styles.sectionTitle}>Report someone</h2>
          <p className={styles.desc}>{copyData.safety.reportNote}</p>
          <form className={styles.row} onSubmit={handleReport}>
            <label htmlFor="rep-target" className="sr-only">
              Person to report
            </label>
            <input
              id="rep-target"
              type="text"
              className={styles.input}
              placeholder="Nickname…"
              value={reportTarget}
              onChange={(e) => setReportTarget(e.target.value)}
            />
            <label htmlFor="rep-reason" className="sr-only">
              What happened
            </label>
            <input
              id="rep-reason"
              type="text"
              className={styles.input}
              placeholder="Short note (optional)…"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
            />
            <InkButton type="submit" variant="primary" size="sm">
              Send report
            </InkButton>
          </form>

          {feedback ? <div className={styles.notice}>{feedback}</div> : null}
          {safety.reports.length > 0 ? (
            <p className={styles.stamp} style={{ marginTop: '0.6rem' }}>
              {safety.reports.length} local report note(s) logged.
            </p>
          ) : null}
        </InkCard>
      </div>
    </main>
  );
}
