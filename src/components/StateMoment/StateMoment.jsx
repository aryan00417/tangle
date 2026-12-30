import copyData from '../../data/copy.json';
import { InkCard } from '../InkCard/InkCard.jsx';
import { InkButton } from '../InkButton/InkButton.jsx';
import { SpeechTag } from '../SpeechTag/SpeechTag.jsx';
import { PixelScene } from '../PixelScene/PixelScene.jsx';
import styles from './StateMoment.module.css';

/**
 * Illustrated empty, loading, and error states — zero spinners,
 * zero "Something went wrong."
 */
export function StateMoment({
  kind = 'empty', // 'empty' | 'loading' | 'error'
  title,
  body,
  actionLabel,
  onAction,
  actionTo
}) {
  const preset = copyData.states[kind] || copyData.states.empty;

  return (
    <div className={styles.wrap} role={kind === 'error' ? 'alert' : 'status'}>
      <InkCard seed={`state-${kind}`} attachment="tape" tilt={kind === 'error' ? 1.2 : -0.9}>
        <SpeechTag
          redDot={kind === 'error'}
          icon={kind === 'loading' ? 'clock' : kind === 'error' ? 'flag' : 'note'}
          shiver={false}
        >
          {preset.label}
        </SpeechTag>

        <h2 className={styles.title}>{title || preset.title}</h2>
        <p className={styles.body}>{body || preset.body}</p>

        <PixelScene
          scene={preset.scene}
          caption={preset.label}
          stamp={kind}
          tilt={kind === 'loading' ? -1 : 1.1}
        />

        {(actionLabel && (onAction || actionTo)) ? (
          <div className={styles.actionRow}>
            <InkButton
              variant="secondary"
              size="sm"
              to={actionTo}
              onClick={onAction}
            >
              {actionLabel}
            </InkButton>
          </div>
        ) : null}
      </InkCard>
    </div>
  );
}
