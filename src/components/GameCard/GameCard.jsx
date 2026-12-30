import { useState } from 'react';
import { Icon } from '../Icon/Icon.jsx';
import { InkButton } from '../InkButton/InkButton.jsx';
import styles from './GameCard.module.css';

/**
 * Passing-note game card embedded directly inside the chat flow.
 * Supports:
 *  - twoTruths (Two Truths and a Lie)
 *  - wouldYouRather (Would You Rather)
 *  - knowMe (Know Me 3-question quiz)
 */
export function GameCard({ type, data, partnerName, onComplete, onClose }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const resetNext = () => {
    setPick(null);
    if (type === 'knowMe') {
      if (roundIdx + 1 < data.length) {
        setRoundIdx(roundIdx + 1);
      } else {
        setQuizDone(true);
        onComplete?.(`Know Me quiz: guessed ${score}/${data.length} right about ${partnerName}.`);
      }
    } else {
      setRoundIdx((prev) => (prev + 1) % data.length);
    }
  };

  if (type === 'twoTruths') {
    const item = data[roundIdx];
    const pickedStmt = item.statements.find((s) => s.id === pick);

    return (
      <section className={styles.card} aria-label="Two Truths and a Lie">
        <div className={styles.head}>
          <div className={styles.titleRow}>
            <Icon name="dice" size={18} color="var(--thread-line)" />
            <span>Two Truths &amp; a Lie</span>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close game">
            <Icon name="x" size={16} />
          </button>
        </div>

        <p className={styles.prompt}>{item.prompt}</p>
        <div className={styles.options}>
          {item.statements.map((stmt) => {
            const isPicked = pick === stmt.id;
            const revealLie = pick !== null && stmt.isLie;
            return (
              <button
                key={stmt.id}
                type="button"
                disabled={pick !== null}
                className={[
                  styles.optBtn,
                  isPicked ? styles.optPicked : '',
                  revealLie ? styles.optCorrect : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => {
                  setPick(stmt.id);
                  onComplete?.(
                    stmt.isLie
                      ? `Two Truths: caught ${partnerName}'s lie on the first guess.`
                      : `Two Truths: fell for the lie ("${stmt.text.slice(0, 38)}…").`
                  );
                }}
              >
                {stmt.text}
                {revealLie ? '  [lie]' : ''}
              </button>
            );
          })}
        </div>

        {pick ? (
          <div className={styles.result}>
            <strong>{pickedStmt?.isLie ? 'Got it.' : 'Tricked you.'}</strong> {item.reveal}
          </div>
        ) : null}

        <div className={styles.footer}>
          <span className={styles.stamp}>Round {roundIdx + 1} of {data.length}</span>
          {pick ? (
            <InkButton variant="secondary" size="sm" onClick={resetNext}>
              Another round
            </InkButton>
          ) : null}
        </div>
      </section>
    );
  }

  if (type === 'wouldYouRather') {
    const item = data[roundIdx];
    const matched = pick !== null && pick === item.theirPick;

    return (
      <section className={styles.card} aria-label="Would You Rather">
        <div className={styles.head}>
          <div className={styles.titleRow}>
            <Icon name="note" size={18} color="var(--thread-line)" />
            <span>Would You Rather</span>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close game">
            <Icon name="x" size={16} />
          </button>
        </div>

        <p className={styles.prompt}>{item.question}</p>
        <div className={styles.split}>
          <button
            type="button"
            disabled={pick !== null}
            className={`${styles.optBtn} ${pick === 'a' ? styles.optPicked : ''}`}
            onClick={() => {
              setPick('a');
              onComplete?.(`Would You Rather: picked "${item.optionA}".`);
            }}
          >
            {item.optionA}
          </button>
          <button
            type="button"
            disabled={pick !== null}
            className={`${styles.optBtn} ${pick === 'b' ? styles.optPicked : ''}`}
            onClick={() => {
              setPick('b');
              onComplete?.(`Would You Rather: picked "${item.optionB}".`);
            }}
          >
            {item.optionB}
          </button>
        </div>

        {pick ? (
          <div className={styles.result}>
            <strong>
              {matched ? `Same pick as ${partnerName}.` : `${partnerName} went the other way.`}
            </strong>{' '}
            &ldquo;{item.theirNote}&rdquo;
          </div>
        ) : null}

        <div className={styles.footer}>
          <span className={styles.stamp}>Card {roundIdx + 1} of {data.length}</span>
          {pick ? (
            <InkButton variant="secondary" size="sm" onClick={resetNext}>
              Next dilemma
            </InkButton>
          ) : null}
        </div>
      </section>
    );
  }

  // knowMe quiz
  if (quizDone) {
    return (
      <section className={styles.card} aria-label="Know Me quiz result">
        <div className={styles.head}>
          <div className={styles.titleRow}>
            <Icon name="heart" size={18} color="var(--thread-line)" />
            <span>Know Me — done</span>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close game">
            <Icon name="x" size={16} />
          </button>
        </div>
        <p className={styles.prompt}>
          You guessed {score} out of {data.length} about {partnerName}.
        </p>
        <p className={styles.stamp}>
          Sent to the chat — the knot loosened a little more.
        </p>
        <div className={styles.footer}>
          <InkButton
            variant="secondary"
            size="sm"
            onClick={() => {
              setRoundIdx(0);
              setPick(null);
              setScore(0);
              setQuizDone(false);
            }}
          >
            Play again
          </InkButton>
        </div>
      </section>
    );
  }

  const q = data[roundIdx];
  const isRight = pick === q.answer;

  return (
    <section className={styles.card} aria-label="Know Me quiz">
      <div className={styles.head}>
        <div className={styles.titleRow}>
          <Icon name="heart" size={18} color="var(--thread-line)" />
          <span>Know Me Quiz</span>
        </div>
        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close game">
          <Icon name="x" size={16} />
        </button>
      </div>

      <p className={styles.prompt}>{q.question}</p>
      <div className={styles.options}>
        {q.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            disabled={pick !== null}
            className={[
              styles.optBtn,
              pick === opt.id ? styles.optPicked : '',
              pick !== null && opt.id === q.answer ? styles.optCorrect : ''
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => {
              setPick(opt.id);
              if (opt.id === q.answer) setScore((s) => s + 1);
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {pick ? (
        <div className={styles.result}>
          <strong>{isRight ? 'Nailed it.' : 'Close guess.'}</strong> {q.note}
        </div>
      ) : null}

      <div className={styles.footer}>
        <span className={styles.stamp}>
          Q{roundIdx + 1}/{data.length} · Score {score}
        </span>
        {pick ? (
          <InkButton variant="secondary" size="sm" onClick={resetNext}>
            {roundIdx + 1 === data.length ? 'Finish & send' : 'Next'}
          </InkButton>
        ) : null}
      </div>
    </section>
  );
}
