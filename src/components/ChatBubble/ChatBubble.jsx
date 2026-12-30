import { seededRange } from '../../utils/seed.js';
import { useShiver } from '../../utils/shiver.jsx';
import styles from './ChatBubble.module.css';

/**
 * Hand-drawn irregular chat bubble (mine / theirs / system note).
 */
export function ChatBubble({ message }) {
  const { sender, text, time, refLabel, id } = message;
  const tilt = Number(seededRange(id || text, -0.45, 0.45).toFixed(2));

  if (sender === 'system') {
    return (
      <div className={`${styles.row} ${styles.systemRow}`}>
        <div className={styles.system}>{text}</div>
      </div>
    );
  }

  const isMe = sender === 'me';

  return (
    <div className={`${styles.row} ${isMe ? styles.meRow : styles.themRow}`}>
      <div
        className={`${styles.bubble} ${isMe ? styles.me : styles.them}`}
        style={{ '--tilt': `${tilt}deg` }}
      >
        {refLabel ? <span className={styles.refTag}>re: {refLabel}</span> : null}
        <div>{text}</div>
      </div>
      {time ? <span className={styles.time}>{time}</span> : null}
    </div>
  );
}

/**
 * Typing state shown as a hand-drawn wiggling red line (never three pulsing SaaS dots).
 */
export function TypingLine({ label = 'writing a note' }) {
  const { frame, enabled } = useShiver();
  const amp = enabled ? (frame === 1 ? 5 : frame === 2 ? -5 : 2) : 0;

  return (
    <div className={styles.typingWrap} role="status" aria-label={label}>
      <svg width="46" height="14" viewBox="0 0 46 14" fill="none" aria-hidden="true">
        <path
          d={`M2 7 Q10 ${7 - amp}, 18 7 T34 7 T44 ${7 + amp * 0.6}`}
          stroke="var(--thread-line)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <span style={{ fontFamily: 'var(--font-stamp)', fontSize: '0.68rem', color: 'var(--ink-muted)' }}>
        {label}
      </span>
    </div>
  );
}
