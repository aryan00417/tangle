import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { Thread } from '../../components/Thread/Thread.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { TornFrame } from '../../components/TornFrame/TornFrame.jsx';
import { StateMoment } from '../../components/StateMoment/StateMoment.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import styles from './ClassicModePage.module.css';

const WAVE_HEIGHTS = [30, 58, 42, 82, 65, 95, 48, 72, 38, 86, 54, 62, 44, 78, 35, 68];

export function ClassicModePage() {
  const navigate = useNavigate();
  const { chats, startOrSendThread } = useApp();
  const [users, setUsers] = useState([]);
  const [skippedIds, setSkippedIds] = useState([]);
  const [playingBlock, setPlayingBlock] = useState(null);
  const [composeTarget, setComposeTarget] = useState(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    let active = true;
    tangleService.getUsers().then((list) => {
      if (active) setUsers(list.filter((u) => u.classicAvailable));
    });
    return () => {
      active = false;
    };
  }, []);

  // Hide anyone you are already chatting with + anyone you skipped this pass
  const activeChatIds = useMemo(() => new Set(chats.map((c) => c.userId)), [chats]);
  const queue = useMemo(
    () => users.filter((u) => !activeChatIds.has(u.id) && !skippedIds.includes(u.id)),
    [users, activeChatIds, skippedIds]
  );

  const user = queue[0] || null;

  const handleSkip = () => {
    if (!user) return;
    setSkippedIds((prev) => [...prev, user.id]);
    setComposeTarget(null);
    setPlayingBlock(null);
    setDraft('');
  };

  const handleSend = (block) => {
    if (!user) return;
    const contextLabel = block?.label || block?.title || block?.caption || 'profile';
    const note = draft.trim() || `Liked your "${contextLabel}" — tell me more?`;
    const threadId = startOrSendThread(user, note, contextLabel);
    setComposeTarget(null);
    setDraft('');
    navigate(`/chats/${threadId}`);
  };

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="untied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <InkButton to="/chats" variant="secondary" size="sm">
            Chats ({chats.length})
          </InkButton>
          <InkButton to="/preferences" variant="ghost" size="sm" icon="sliders">
            Filters
          </InkButton>
        </div>
      </header>

      <SpeechTag icon="camera" redDot shiver={false}>
        Classic · one person at a time
      </SpeechTag>
      <h1 className={styles.title}>One sheet at a time.</h1>
      <p className={styles.sub}>
        Decide calmly — <strong>Skip</strong> to see the next person, or{' '}
        <strong>Send a thread</strong> to start chatting. People you&apos;re already chatting with
        stay hidden here.
      </p>

      {!user ? (
        <StateMoment
          kind="empty"
          title={
            skippedIds.length > 0
              ? 'You saw everyone for now.'
              : "You're already chatting with everyone here."
          }
          body={
            skippedIds.length > 0
              ? 'Check your open chats, or bring back the profiles you skipped.'
              : 'Open Chats to keep talking, or peek at your matches’ boards in the Hub.'
          }
          actionLabel={skippedIds.length > 0 ? 'See skipped again' : 'Open Chats'}
          actionTo={skippedIds.length > 0 ? undefined : '/chats'}
          onAction={skippedIds.length > 0 ? () => setSkippedIds([]) : undefined}
        />
      ) : (
        <section aria-label={`${user.name}'s Classic profile`}>
          <div className={styles.profileHead}>
            <div>
              <h2 className={styles.personName}>
                {user.name}, {user.age}
              </h2>
              <span className={styles.stamp}>
                {user.pronouns} · {user.distance} · {user.moodLabel}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className={styles.stamp}>{queue.length} left</span>
              <InkButton variant="secondary" size="sm" onClick={handleSkip}>
                Skip →
              </InkButton>
            </div>
          </div>

          <div className={styles.collage}>
            {user.classicBlocks.map((block, bIdx) => {
              const isComposing = composeTarget === block.id;
              const isPlaying = playingBlock === block.id;

              return (
                <div key={block.id} className={bIdx % 2 === 1 ? styles.stagger : ''}>
                  {block.type === 'photo' || block.type === 'video' ? (
                    <InkCard
                      seed={`${user.id}-${block.id}`}
                      tone="paper"
                      shadow="none"
                      tilt={0}
                      shiver={false}
                    >
                      <TornFrame
                        variant={block.variant}
                        caption={block.caption}
                        stamp={block.type === 'video' ? `Loop · ${block.duration}` : block.stamp}
                        seed={`${user.id}-${block.id}`}
                        tape
                      />
                      <div className={styles.blockFooter}>
                        <button
                          type="button"
                          className={styles.sendBtn}
                          onClick={() => setComposeTarget(isComposing ? null : block.id)}
                        >
                          <Knot size={18} showInkOutline={false} label="" />
                          <span>Send a thread</span>
                        </button>
                      </div>
                      {isComposing ? (
                        <div className={styles.composer}>
                          <label htmlFor={`note-${block.id}`} className="sr-only">
                            Write a note about this block
                          </label>
                          <textarea
                            id={`note-${block.id}`}
                            className={styles.composerInput}
                            placeholder={`Say something about this ${block.type}…`}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                          />
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <InkButton variant="ghost" size="sm" onClick={() => setComposeTarget(null)}>
                              Cancel
                            </InkButton>
                            <InkButton variant="primary" size="sm" onClick={() => handleSend(block)}>
                              Send note
                            </InkButton>
                          </div>
                        </div>
                      ) : null}
                    </InkCard>
                  ) : (
                    <InkCard
                      seed={`${user.id}-${block.id}`}
                      attachment={bIdx % 2 === 0 ? 'pin' : 'tape'}
                      tone={block.type === 'sticker' ? 'shade' : 'bright'}
                      tilt={bIdx % 2 === 0 ? -1.1 : 1.2}
                      shiver={false}
                    >
                      {block.type === 'prompt' ? (
                        <>
                          <span className={styles.stamp}>{block.label}</span>
                          <p
                            style={{
                              fontFamily: 'var(--font-display)',
                              fontSize: '1.35rem',
                              fontWeight: 700,
                              lineHeight: 1.18,
                              marginTop: '0.45rem'
                            }}
                          >
                            &ldquo;{block.text}&rdquo;
                          </p>
                        </>
                      ) : null}

                      {block.type === 'voice' ? (
                        <>
                          <span className={styles.stamp}>
                            <Icon name="music" size={13} /> Voice note · {block.duration}
                          </span>
                          <div style={{ fontWeight: 700, marginTop: '0.35rem' }}>{block.title}</div>
                          <div className={styles.voicePlayer}>
                            <button
                              type="button"
                              className={styles.playBtn}
                              onClick={() => setPlayingBlock(isPlaying ? null : block.id)}
                              aria-label={isPlaying ? 'Pause voice note preview' : 'Play voice note preview'}
                            >
                              {isPlaying ? 'II' : '▶'}
                            </button>
                            <div className={styles.waveform} aria-hidden="true">
                              {WAVE_HEIGHTS.map((h, wi) => (
                                <span
                                  key={wi}
                                  className={`${styles.bar} ${isPlaying && wi < 10 ? styles.barActive : ''}`}
                                  style={{ height: `${h}%` }}
                                />
                              ))}
                            </div>
                          </div>
                          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-soft)' }}>
                            &ldquo;{block.transcript}&rdquo;
                          </p>
                        </>
                      ) : null}

                      {block.type === 'list' ? (
                        <>
                          <span className={styles.stamp}>{block.label}</span>
                          <ul className={styles.listBlock}>
                            {block.items.map((it) => (
                              <li key={it}>{it}</li>
                            ))}
                          </ul>
                        </>
                      ) : null}

                      {block.type === 'sticker' ? (
                        <p className={styles.stickerText}>{block.text}</p>
                      ) : null}

                      {block.type === 'freeform' ? (
                        <>
                          <span className={styles.stamp}>Note</span>
                          <p style={{ marginTop: '0.45rem', color: 'var(--ink-soft)' }}>{block.text}</p>
                        </>
                      ) : null}

                      <div className={styles.blockFooter}>
                        <button
                          type="button"
                          className={styles.sendBtn}
                          onClick={() => setComposeTarget(isComposing ? null : block.id)}
                        >
                          <Knot size={18} showInkOutline={false} label="" />
                          <span>Send a thread</span>
                        </button>
                      </div>

                      {isComposing ? (
                        <div className={styles.composer}>
                          <label htmlFor={`note-${block.id}`} className="sr-only">
                            Write a note about this block
                          </label>
                          <textarea
                            id={`note-${block.id}`}
                            className={styles.composerInput}
                            placeholder="Write a quick reply…"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                          />
                          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                            <InkButton variant="ghost" size="sm" onClick={() => setComposeTarget(null)}>
                              Cancel
                            </InkButton>
                            <InkButton variant="primary" size="sm" onClick={() => handleSend(block)}>
                              Send note
                            </InkButton>
                          </div>
                        </div>
                      ) : null}
                    </InkCard>
                  )}
                </div>
              );
            })}
          </div>

          <div className={styles.divider}>
            <Thread width={920} height={32} x1={8} y1={16} x2={912} y2={16} sag={10} seed={`classic-${user.id}`} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <InkButton variant="secondary" onClick={handleSkip}>
              Skip {user.name}
            </InkButton>
            <InkButton
              variant="primary"
              onClick={() => handleSend({ label: 'your profile' })}
            >
              Send a thread to {user.name}
            </InkButton>
          </div>
        </section>
      )}
    </main>
  );
}
