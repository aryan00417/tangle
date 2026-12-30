import { Icon } from '../Icon/Icon.jsx';
import { seededRange } from '../../utils/seed.js';
import styles from './Chip.module.css';

/**
 * Tactile pill chip used for onboarding answers, filters, and dealbreakers.
 * Filled black pill = selected, outlined = unselected, dashed = soft ("prefer, don't require").
 */
export function Chip({
  label,
  selected = false,
  soft = false,
  icon,
  redDot = false,
  interactive = true,
  seed,
  onClick,
  className = '',
  children
}) {
  const tilt = Number(seededRange(seed || label || 'chip', -1.4, 1.4).toFixed(2));

  const classes = [
    styles.chip,
    selected ? styles.selected : '',
    soft ? styles.soft : '',
    !interactive ? styles.static : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {redDot ? <span className={styles.dot} aria-hidden="true" /> : null}
      {icon ? <Icon name={icon} size={15} /> : null}
      <span>{label || children}</span>
      {soft ? <span className={styles.softTag}>soft</span> : null}
    </>
  );

  if (!interactive) {
    return (
      <span className={classes} style={{ '--tilt': `${tilt}deg` }}>
        {content}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      style={{ '--tilt': `${tilt}deg` }}
      aria-pressed={selected}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
