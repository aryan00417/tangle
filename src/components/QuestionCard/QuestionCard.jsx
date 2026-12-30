import { InkCard } from '../InkCard/InkCard.jsx';
import { Chip } from '../Chip/Chip.jsx';
import { Icon } from '../Icon/Icon.jsx';
import { SpeechTag } from '../SpeechTag/SpeechTag.jsx';
import styles from './QuestionCard.module.css';

/**
 * Single questionnaire card supporting four playful input formats:
 *  - chips (single or multi-select)
 *  - either_or (two oversized tilted stickers)
 *  - slider (custom chunky ink track + red knot thumb)
 *  - ranking (tap up/down arrows to reorder; 44px+ hit targets)
 */
export function QuestionCard({ question, index, total, value, onChange }) {
  const handleChipClick = (optValue) => {
    if (question.multi) {
      const current = Array.isArray(value) ? value : [];
      if (current.includes(optValue)) {
        onChange(current.filter((v) => v !== optValue));
      } else if (!question.maxSelect || current.length < question.maxSelect) {
        onChange([...current, optValue]);
      } else {
        // Replace oldest pick so tapping never feels dead
        onChange([...current.slice(1), optValue]);
      }
    } else {
      onChange(optValue);
    }
  };

  const currentRank = (() => {
    if (question.type !== 'ranking') return [];
    const base = question.items.map((it) => it.id);
    if (Array.isArray(value) && value.length === base.length) return value;
    return base;
  })();

  const moveRank = (idx, dir) => {
    const next = [...currentRank];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  const sliderVal =
    typeof value === 'number' ? value : question.defaultValue ?? 50;

  return (
    <InkCard
      seed={question.id}
      attachment={index % 2 === 0 ? 'tape' : 'pin'}
      tilt={index % 2 === 0 ? -0.9 : 1.0}
      shiver={false}
    >
      <div className={styles.header}>
        <span className={styles.counter}>
          <Icon name={question.icon || 'note'} size={15} color="var(--thread-line)" />
          <span>
            Question {index + 1} of {total}
          </span>
        </span>
        {question.tag ? <SpeechTag shiver={false}>{question.tag}</SpeechTag> : null}
      </div>

      <h2 className={styles.prompt}>{question.prompt}</h2>
      {question.note ? <p className={styles.note}>{question.note}</p> : null}

      {question.type === 'chips' ? (
        <div className={styles.chipGrid} role="group" aria-label={question.prompt}>
          {question.options.map((opt) => {
            const selected = question.multi
              ? Array.isArray(value) && value.includes(opt.value)
              : value === opt.value;
            return (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={selected}
                redDot={selected}
                seed={`${question.id}-${opt.value}`}
                onClick={() => handleChipClick(opt.value)}
              />
            );
          })}
        </div>
      ) : null}

      {question.type === 'either_or' ? (
        <div className={styles.eitherGrid} role="radiogroup" aria-label={question.prompt}>
          {question.options.map((opt, i) => {
            const selected = value === opt.value;
            return (
              <div key={opt.value} style={{ display: 'contents' }}>
                {i === 1 ? (
                  <span className={styles.eitherOr} aria-hidden="true">
                    or
                  </span>
                ) : null}
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={[styles.eitherBtn, selected ? styles.eitherSelected : '']
                    .filter(Boolean)
                    .join(' ')}
                  style={{ '--tilt': i === 0 ? '-1.4deg' : '1.4deg' }}
                  onClick={() => onChange(opt.value)}
                >
                  <span className={styles.eitherLabel}>{opt.label}</span>
                  {opt.sub ? <span className={styles.eitherSub}>{opt.sub}</span> : null}
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      {question.type === 'slider' ? (
        <div className={styles.sliderWrap}>
          <label htmlFor={`slider-${question.id}`} className="sr-only">
            {question.prompt}
          </label>
          <input
            id={`slider-${question.id}`}
            type="range"
            min={question.min ?? 0}
            max={question.max ?? 100}
            value={sliderVal}
            onChange={(e) => onChange(Number(e.target.value))}
            className={styles.slider}
          />
          <div className={styles.sliderLabels}>
            <span>{question.leftLabel}</span>
            <span style={{ textAlign: 'right' }}>{question.rightLabel}</span>
          </div>
          <span className={styles.sliderValue}>
            Lean: {sliderVal < 35 ? 'left' : sliderVal > 65 ? 'right' : 'somewhere in the middle'} ({sliderVal}/100)
          </span>
        </div>
      ) : null}

      {question.type === 'ranking' ? (
        <div className={styles.rankList} role="list" aria-label={question.prompt}>
          {currentRank.map((itemId, rIdx) => {
            const item = question.items.find((it) => it.id === itemId);
            if (!item) return null;
            return (
              <div key={item.id} className={styles.rankRow} role="listitem">
                <span className={styles.rankNum}>{rIdx + 1}</span>
                <span className={styles.rankText}>{item.label}</span>
                <div className={styles.rankBtns}>
                  <button
                    type="button"
                    className={styles.nudgeBtn}
                    disabled={rIdx === 0}
                    onClick={() => moveRank(rIdx, -1)}
                    aria-label={`Move ${item.label} up`}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className={styles.nudgeBtn}
                    disabled={rIdx === currentRank.length - 1}
                    onClick={() => moveRank(rIdx, 1)}
                    aria-label={`Move ${item.label} down`}
                  >
                    ↓
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </InkCard>
  );
}
