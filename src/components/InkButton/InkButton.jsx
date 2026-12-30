import { Link } from 'react-router-dom';
import { Knot } from '../Knot/Knot.jsx';
import { Icon } from '../Icon/Icon.jsx';
import styles from './InkButton.module.css';

/**
 * Hand-inked tactile CTA button.
 * - primary: tilted vermilion slab with chunky ink border and knot sticker
 * - secondary: paper sticker with a vermilion dot
 * - ink: black stamp button with red offset shadow
 * - ghost: dashed ink outline for low-emphasis actions
 * All variants enforce >= 44px tap targets and stepped squash-press motion.
 */
export function InkButton({
  variant = 'primary',
  size = 'md',
  to,
  href,
  icon,
  showKnot = variant === 'primary',
  showDot = variant === 'secondary' && !icon,
  tilt,
  fullWidth = false,
  type = 'button',
  className = '',
  style,
  children,
  ...rest
}) {
  const classes = [
    styles.button,
    styles[variant] || styles.primary,
    size === 'sm' ? styles.sm : '',
    fullWidth ? styles.fullWidth : '',
    'squash-press',
    className
  ]
    .filter(Boolean)
    .join(' ');

  const mergedStyle = {
    ...(typeof tilt === 'number' ? { '--tilt': `${tilt}deg` } : {}),
    ...style
  };

  const inner = (
    <>
      {showKnot ? (
        <span className={styles.knotWrap} aria-hidden="true">
          <Knot size={20} showInkOutline={false} label="" />
        </span>
      ) : null}
      {!showKnot && showDot ? <span className={styles.redDot} aria-hidden="true" /> : null}
      {icon ? <Icon name={icon} size={17} /> : null}
      <span>{children}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} style={mergedStyle} {...rest}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} style={mergedStyle} {...rest}>
        {inner}
      </a>
    );
  }

  return (
    <button type={type} className={classes} style={mergedStyle} {...rest}>
      {inner}
    </button>
  );
}
