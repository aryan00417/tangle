import { Icon } from '../Icon/Icon.jsx';
import { getShiverStyle } from '../../utils/shiver.jsx';
import styles from './SpeechTag.module.css';

/**
 * Black pill speech-bubble label / tooltip with crisp off-white text.
 */
export function SpeechTag({
  children,
  icon,
  redDot = false,
  tail = 'none', // 'none' | 'bottom-left' | 'bottom-right' | 'top-left'
  tilt = -1.5,
  shiver = true,
  className = '',
  style
}) {
  const tailClass =
    tail === 'bottom-left'
      ? styles.tailBottomLeft
      : tail === 'bottom-right'
        ? styles.tailBottomRight
        : tail === 'top-left'
          ? styles.tailTopLeft
          : '';

  return (
    <span
      className={[styles.tag, tailClass, shiver ? 'shiver-wiggle' : '', className]
        .filter(Boolean)
        .join(' ')}
      style={{ ...getShiverStyle(String(children), tilt), ...style }}
    >
      {redDot ? <span className={styles.dot} aria-hidden="true" /> : null}
      {icon ? <Icon name={icon} size={13} color="var(--paper-bright)" /> : null}
      <span>{children}</span>
    </span>
  );
}
