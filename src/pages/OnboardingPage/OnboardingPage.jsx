import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { QuestionCard } from '../../components/QuestionCard/QuestionCard.jsx';
import { Thread } from '../../components/Thread/Thread.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { PixelScene } from '../../components/PixelScene/PixelScene.jsx';
import styles from './OnboardingPage.module.css';

const NICKNAME_SUGGESTIONS = ['paper_moth', 'rain_receipt', 'toast_radio', 'moss_ticket', 'lamp_noise'];

export function OnboardingPage() {
  const [searchParams] = useSearchParams();
  const {
    onboarding,
    answeredCount,
    setAnswer,
    setCurrentIndex,
    setNickname,
    completeOnboarding,
    resetOnboarding
  } = useApp();

  const [questions, setQuestions] = useState([]);
  const [draftNick, setDraftNick] = useState(onboarding.nickname || 'paper_moth');
  const sampleAppliedRef = useRef(false);

  useEffect(() => {
    let active = true;
    tangleService.getQuestions().then((data) => {
      if (active) setQuestions(data);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!sampleAppliedRef.current && searchParams.get('sample') === 'types' && questions.length > 0) {
      sampleAppliedRef.current = true;
      setCurrentIndex(1); // Land on the first either_or card once
    }
  }, [searchParams, questions.length, setCurrentIndex]);

  const idx = Math.max(0, Math.min(Math.max(0, questions.length - 1), onboarding.currentIndex));
  const current = questions[idx];
  const progress = questions.length > 0 ? (idx + 1) / questions.length : 0;

  const isAnswered = useMemo(() => {
    if (!current) return false;
    const val = onboarding.answers[current.id];
    if (val === undefined || val === null) return false;
    if (Array.isArray(val)) return val.length > 0;
    return true;
  }, [current, onboarding.answers]);

  // Keyboard navigation: Left/Right arrows move between cards
  useEffect(() => {
    const onKey = (e) => {
      if (onboarding.completed) return;
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight' && idx < questions.length - 1) {
        setCurrentIndex(idx + 1);
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        setCurrentIndex(idx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [idx, questions.length, onboarding.completed, setCurrentIndex]);

  if (questions.length === 0) {
    return (
      <main className={styles.page}>
        <p className={styles.stamp}>Unspooling your 40 questions…</p>
      </main>
    );
  }

  const handleNext = () => {
    if (idx < questions.length - 1) {
      setCurrentIndex(idx + 1);
    } else {
      if (!onboarding.nickname) setNickname(draftNick.trim() || 'paper_moth');
      completeOnboarding();
    }
  };

  const handleFinishEarly = () => {
    if (!onboarding.nickname) setNickname(draftNick.trim() || 'paper_moth');
    completeOnboarding();
  };

  if (onboarding.completed) {
    return (
      <main className={styles.page}>
        <header className={styles.topbar}>
          <Link to="/" className={styles.brand}>
            <Knot size={28} state="loosening" looseness={0.45} label="Tangle knot" />
            <span>Tangle</span>
          </Link>
          <span className={styles.stamp}>Saved locally · {answeredCount}/40 answered</span>
        </header>

        <div className={styles.doneGrid}>
          <InkCard seed="onboarding-done" attachment="tape" tilt={-1}>
            <SpeechTag icon="check" redDot shiver={false}>
              First thread tied
            </SpeechTag>
            <h1 className={styles.doneTitle}>That&apos;s enough to match on.</h1>
            <p style={{ color: 'var(--ink-soft)' }}>
              Your answers power Blind Mode matching — no photos needed until you both untie. Pick
              the nickname people see behind the curtain:
            </p>

            <div className={styles.nickField}>
              <label htmlFor="nick-input" className={styles.stamp}>
                Blind Mode nickname
              </label>
              <input
                id="nick-input"
                type="text"
                maxLength={24}
                className={styles.nickInput}
                value={onboarding.nickname || draftNick}
                onChange={(e) => {
                  setDraftNick(e.target.value);
                  setNickname(e.target.value);
                }}
              />
              <div className={styles.chipRow}>
                {NICKNAME_SUGGESTIONS.map((name) => (
                  <Chip
                    key={name}
                    label={name}
                    selected={(onboarding.nickname || draftNick) === name}
                    onClick={() => {
                      setDraftNick(name);
                      setNickname(name);
                    }}
                  />
                ))}
              </div>
            </div>

            <div className={styles.actions} style={{ justifyContent: 'flex-start' }}>
              <InkButton to="/modes" variant="primary">
                Pick your mode
              </InkButton>
              <InkButton
                variant="secondary"
                onClick={() => {
                  resetOnboarding();
                }}
              >
                Retake questions
              </InkButton>
            </div>
          </InkCard>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <PixelScene
              scene="curtain"
              caption={`Ready as ${onboarding.nickname || draftNick || 'paper_moth'}`}
              stamp="Phase 3 next"
              tape
              tilt={1.6}
            />
            <InkCard seed="next-phase-note" tone="shade" tilt={-1.4}>
              <span className={styles.stamp}>Ready to browse</span>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-soft)', marginTop: '0.4rem' }}>
                Jump straight into the Blind Mode corkboard, Classic scrapbook profiles, or set soft
                dealbreakers. Blind and Classic can both stay on at once.
              </p>
            </InkCard>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={28} state="tied" label="Back to Tangle home" />
          <span>Tangle</span>
        </Link>
        <button
          type="button"
          className={styles.jumpBtn}
          onClick={handleFinishEarly}
        >
          Preview done ({answeredCount}/40)
        </button>
      </header>

      <div className={styles.progressBlock}>
        <div className={styles.progressMeta}>
          <span className={styles.stamp}>
            Red thread progress · {answeredCount} answered
          </span>
          <span className={styles.stamp}>{Math.round(progress * 100)}%</span>
        </div>
        <Thread
          width={680}
          height={34}
          x1={8}
          y1={18}
          x2={672}
          y2={16}
          sag={9}
          wobble={4}
          strokeWidth={3.5}
          progress={progress}
          seed="onboarding-progress"
          label={`Question ${idx + 1} of ${questions.length}`}
        />
      </div>

      {/* Quick demo switcher to inspect all 4 question formats */}
      <div className={styles.quickJump} aria-label="Jump to question format">
        <span className={styles.stamp}>Try format:</span>
        <button type="button" className={styles.jumpBtn} onClick={() => setCurrentIndex(0)}>
          Q1 chips
        </button>
        <button type="button" className={styles.jumpBtn} onClick={() => setCurrentIndex(1)}>
          Q2 either/or
        </button>
        <button type="button" className={styles.jumpBtn} onClick={() => setCurrentIndex(2)}>
          Q3 slider
        </button>
        <button type="button" className={styles.jumpBtn} onClick={() => setCurrentIndex(3)}>
          Q4 ranking
        </button>
      </div>

      <QuestionCard
        question={current}
        index={idx}
        total={questions.length}
        value={onboarding.answers[current.id]}
        onChange={(val) => setAnswer(current.id, val)}
      />

      <div className={styles.actions}>
        <div className={styles.leftActions}>
          <InkButton
            variant="secondary"
            size="sm"
            onClick={() => setCurrentIndex(Math.max(0, idx - 1))}
            disabled={idx === 0}
          >
            Back
          </InkButton>
          <InkButton
            variant="ghost"
            size="sm"
            onClick={handleNext}
          >
            Skip
          </InkButton>
        </div>

        <InkButton variant="primary" onClick={handleNext}>
          {idx === questions.length - 1
            ? 'Tie my first knot'
            : isAnswered
              ? 'Next question'
              : 'Continue'}
        </InkButton>
      </div>

      <p className={styles.hint}>
        Everything saves automatically on this device. Use ← / → arrow keys to flip cards.
      </p>
    </main>
  );
}
