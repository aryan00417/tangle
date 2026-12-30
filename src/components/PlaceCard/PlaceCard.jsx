import { InkCard } from '../InkCard/InkCard.jsx';
import { InkButton } from '../InkButton/InkButton.jsx';
import { Icon } from '../Icon/Icon.jsx';
import { SpeechTag } from '../SpeechTag/SpeechTag.jsx';
import styles from './PlaceCard.module.css';

const KIND_ICON = {
  cafe: 'coffee',
  concert: 'ticket',
  event: 'music',
  activity: 'dice'
};

function DotScale({ score = 3, label }) {
  return (
    <span className={styles.dots} role="img" aria-label={`${label}: ${score} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`${styles.dot} ${n <= score ? styles.dotFilled : ''}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

/**
 * Hub place card with Tangle's hand-drawn couple rating (Vibe / Easy to talk / Budget).
 * Supports both personal-board actions ("Put on my board") and match-board hints
 * ("I'd go here with you").
 */
export function PlaceCard({
  place,
  badge,
  actionLabel,
  actionVariant = 'primary',
  onAction,
  secondaryNote,
  tilt = -0.8
}) {
  const iconName = KIND_ICON[place.kind] || place.icon || 'pin';
  const vibe = place.vibe_score ?? 4;
  const talk = place.talk_score ?? 4;
  const budget = place.budget_score ?? 3;
  const whenText = place.when_label || place.when || 'Anytime';
  const noteText = place.area_note || place.note || '';
  const tipText = place.tip || place.why || '';

  return (
    <InkCard seed={place.id} attachment={badge ? 'pin' : 'tape'} tilt={tilt} shiver={false}>
      <div className={styles.card}>
        <div className={styles.top}>
          <span className={styles.kind}>
            <Icon name={iconName} size={15} color="var(--thread-line)" />
            <span>{place.kind}</span>
          </span>
          {badge ? (
            <SpeechTag redDot shiver={false}>
              {badge}
            </SpeechTag>
          ) : null}
        </div>

        <h3 className={styles.title}>{place.title}</h3>

        <div className={styles.meta}>
          {place.city_label ? `${place.city_label} · ` : ''}
          {whenText}
        </div>

        <div className={styles.ratings} aria-label="Couple rating">
          <span className={styles.rLabel}>Vibe</span>
          <DotScale score={vibe} label="Vibe" />
          <span className={styles.rLabel}>Easy to talk</span>
          <DotScale score={talk} label="Easy to talk" />
          <span className={styles.rLabel}>Budget</span>
          <DotScale score={budget} label="Budget friendliness" />
        </div>

        {tipText ? <p className={styles.tip}>{tipText}</p> : null}
        {noteText ? <p className={styles.note}>{noteText}</p> : null}

        <div className={styles.footer}>
          {onAction ? (
            <InkButton variant={actionVariant} size="sm" onClick={() => onAction(place)}>
              {actionLabel}
            </InkButton>
          ) : null}
          {secondaryNote ? <span className={styles.meta}>{secondaryNote}</span> : null}
        </div>
      </div>
    </InkCard>
  );
}
