import { Link } from 'react-router-dom';
import { Knot } from '../../components/Knot/Knot.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Thread } from '../../components/Thread/Thread.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { PixelScene } from '../../components/PixelScene/PixelScene.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './LandingPage.module.css';

export function LandingPage() {
  const { onboarding, answeredCount } = useApp();
  const { user, signOut } = useAuth();
  const hasProgress = answeredCount > 0 && !onboarding.completed;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          <Knot size={34} state="tied" label="Tangle logo knot" />
          <span className={styles.wordmark}>Tangle</span>
        </Link>

        <nav className={styles.headerLinks} aria-label="Quick links">
          <Link to="/kitchen-sink" className={styles.stampLink}>
            design kit
          </Link>
          {user ? (
            <InkButton variant="secondary" size="sm" onClick={signOut}>
              Sign out
            </InkButton>
          ) : (
            <InkButton to="/auth" variant="secondary" size="sm" icon="lock">
              Sign in
            </InkButton>
          )}
        </nav>
      </header>

      {/* Scrapbook Collage Hero */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroLeft}>
          <SpeechTag icon="scissors" tail="bottom-left" redDot>
            No swipe stack. Ever.
          </SpeechTag>

          <h1 id="hero-title" className={styles.headline}>
            Meet the person.
            <br />
            Then <span className={styles.wavyRed}>untie</span>
            <br />
            the knot.
          </h1>

          <p className={styles.sub}>
            A dating app where you can match blind on personality, browse real profiles without
            endless swiping, jump into safe video calls, and pin date ideas together.
          </p>

          <div className={styles.ctaRow}>
            <InkButton to="/onboarding" variant="primary">
              {hasProgress ? 'Continue questions' : 'Start the 40 questions'}
            </InkButton>
            <InkButton to="/blind" variant="secondary">
              Jump straight into the app
            </InkButton>
          </div>

          {onboarding.completed ? (
            <p className={styles.resumeNote}>
              You finished the questionnaire as <strong>{onboarding.nickname || 'guest'}</strong>.
              Answers saved locally.
            </p>
          ) : hasProgress ? (
            <p className={styles.resumeNote}>
              Saved locally — {answeredCount} of 40 answered so far.
            </p>
          ) : (
            <p className={styles.resumeNote}>
              Frontend prototype · everything saves on your device · skip any question you want.
            </p>
          )}
        </div>

        <div className={styles.heroRight}>
          <div className={styles.floatingTag}>
            <SpeechTag tail="bottom-right" icon="eye-off" tilt={2.4}>
              photos stay tucked till both say yes
            </SpeechTag>
          </div>

          <PixelScene
            scene="curtain"
            caption="Blind Mode — behind the curtain"
            stamp="Fig. 01"
            tape
            tilt={1.6}
          />

          <InkCard seed="hero-slip" tone="paper" attachment="pin" tilt={-2.1} className={styles.miniTicket}>
            <span className={styles.stamp}>Why this knot exists</span>
            <div className={styles.miniTicketTitle}>No awkward reveal pressure.</div>
            <p className={styles.miniTicketBody}>
              Chatting and playing games loosen the string. Only when both people tap Untie do
              photos open. Nothing happens if one person isn&apos;t ready.
            </p>
          </InkCard>
        </div>
      </section>

      <div className={styles.weave}>
        <Thread
          width={980}
          height={72}
          x1={10}
          y1={18}
          x2={970}
          y2={54}
          sag={28}
          loops={1}
          seed="landing-weave"
          drawOnScroll
          endDots
        />
      </div>

      {/* Asymmetric 4-Mode Explainer */}
      <section aria-labelledby="modes-heading">
        <div className={styles.modesIntro}>
          <div>
            <span className={styles.stamp}>Four ways to tangle</span>
            <h2 id="modes-heading" className={styles.sectionHeading}>
              Same paper. Four different moods.
            </h2>
          </div>
          <p className={styles.stamp} style={{ maxWidth: '28ch' }}>
            Switch whenever. Run Blind and Classic at the same time — no rigid funnel.
          </p>
        </div>

        <div className={styles.collageRowA}>
          <InkCard seed="mode-blind" attachment="tape" tilt={-1.2}>
            <div className={styles.modeCardTop}>
              <Chip label="Blind Mode" icon="mask" interactive={false} redDot />
              <span className={styles.stamp}>01 / Curtain</span>
            </div>
            <h3 className={styles.modeTitle}>Nicknames &amp; answers first.</h3>
            <p className={styles.modeCopy}>
              Matched on your 40-question sheet, not a 0.3-second jaw check. Profiles stay anonymous
              on a corkboard linked by red thread until you both choose to untie.
            </p>
            <div className={styles.modeMeta}>
              <Icon name="lock" size={16} color="var(--thread-line)" />
              <span className={styles.stamp}>Mutual reveal only · zero shame if not yet</span>
            </div>
          </InkCard>

          <div className={styles.offsetDown}>
            <PixelScene
              scene="hallway"
              caption="Roulette hallway — hover a doll"
              stamp="Fig. 02"
              tilt={1.9}
            />
          </div>
        </div>

        <div className={styles.collageRowB}>
          <InkCard seed="mode-classic" tone="shade" attachment="pin" tilt={1.4}>
            <div className={styles.modeCardTop}>
              <Chip label="Classic Mode" icon="camera" interactive={false} />
              <span className={styles.stamp}>02 / Collage</span>
            </div>
            <h3 className={styles.modeTitle}>Photos, voice notes, stickers &amp; lists.</h3>
            <p className={styles.modeCopy}>
              More like handing someone your scrapbook than getting sorted in an endless deck.
              Send a thread directly to one specific prompt, photo, or weirdly strong opinion.
            </p>
            <div className={styles.modeMeta}>
              <Chip label="Voice notes" interactive={false} />
              <Chip label="Lists" interactive={false} />
              <Chip label="Soft filters" soft interactive={false} />
            </div>
          </InkCard>

          <InkCard seed="mode-roulette" attachment="tape" tilt={-0.9} className={styles.offsetUp}>
            <div className={styles.modeCardTop}>
              <Chip label="Video Roulette" icon="phone" interactive={false} redDot />
              <span className={styles.stamp}>03 / 18+ only</span>
            </div>
            <h3 className={styles.modeTitle}>Spontaneous calls, minus the chaos.</h3>
            <p className={styles.modeCopy}>
              Explicit consent before every call. Video starts paper-covered so you pick when to
              uncover it. Skip stays visible, report &amp; block take one tap, and nothing is
              recorded.
            </p>
            <SpeechTag icon="shield" tilt={-1.1} shiver={false}>
              Not recorded. Moderated.
            </SpeechTag>
          </InkCard>
        </div>

        <div className={styles.collageRowA} style={{ marginTop: 'var(--space-6)' }}>
          <PixelScene
            scene="cafe"
            caption="The Hub — places near both of you"
            stamp="Fig. 03"
            tape
            tilt={-1.4}
          />

          <InkCard seed="mode-hub" tone="paper" attachment="pin" tilt={1.7}>
            <div className={styles.modeCardTop}>
              <Chip label="The Hub + Games" icon="coffee" interactive={false} />
              <span className={styles.stamp}>04 / Shared board</span>
            </div>
            <h3 className={styles.modeTitle}>Pass notes now. Pick a cafe later.</h3>
            <p className={styles.modeCopy}>
              Inside every chat: Two Truths and a Lie, Would You Rather, and the Know Me quiz —
              plus nearby cafes, gigs, and odd weekend events you can pin straight to a shared plan.
            </p>
            <PixelScene
              scene="notes"
              caption="In-chat passing-note games"
              stamp="Fig. 04"
              tilt={-0.8}
            />
          </InkCard>
        </div>
      </section>

      <div className={styles.weave}>
        <Thread
          width={980}
          height={48}
          x1={10}
          y1={28}
          x2={970}
          y2={20}
          sag={18}
          seed="landing-end"
          drawOnScroll
        />
      </div>

      {/* Closing CTA band */}
      <section className={styles.closingBand} aria-label="Get started">
        <InkCard seed="closing-card" attachment="tape" tilt={-0.8}>
          <span className={styles.stamp}>Takes about 4 minutes · skip freely</span>
          <h2 className={styles.closingTitle}>
            Your answers tie the first knot.
          </h2>
          <p className={styles.closingCopy}>
            No corporate personality quiz. Just 40 weirdly specific prompts about 3 a.m. snacks,
            rain walks, overhead lights, and how you actually text when you like someone.
          </p>
        </InkCard>

        <div className={styles.closingSide}>
          <InkButton to="/onboarding" variant="primary" fullWidth>
            {hasProgress ? `Pick up at Q${answeredCount + 1}` : 'Answer the 40 questions'}
          </InkButton>
          <InkButton to="/kitchen-sink" variant="secondary" fullWidth>
            Inspect the design kit
          </InkButton>
        </div>
      </section>
    </main>
  );
}
