import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { Thread } from '../../components/Thread/Thread.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { SparkScribble } from '../../components/SparkScribble/SparkScribble.jsx';
import { PixelScene } from '../../components/PixelScene/PixelScene.jsx';
import { StateMoment } from '../../components/StateMoment/StateMoment.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import styles from './BlindModePage.module.css';

function DollAvatar({ seed }) {
  const isAlt = seed.length % 2 === 0;
  return (
    <div
      className={styles.avatarBadge}
      style={{ backgroundColor: isAlt ? 'var(--illus-periwinkle)' : 'var(--illus-lavender)' }}
      aria-hidden="true"
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="10" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
        <path d="M5 12 Q14 4 23 12" fill="var(--ink)" />
        <circle cx="10.5" cy="14.5" r="1.4" fill="var(--ink)" />
        <circle cx="17.5" cy="14.5" r="1.4" fill="var(--ink)" />
        <path d="M11 19 L17 19" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function BlindModePage() {
  const navigate = useNavigate();
  const { chats, startBlindThread } = useApp();
  const [users, setUsers] = useState([]);
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    let active = true;
    tangleService.getUsers().then((list) => {
      if (active) setUsers(list.filter((u) => u.blindAvailable));
    });
    return () => {
      active = false;
    };
  }, []);

  const openThread = (user) => {
    const threadId = startBlindThread(user);
    navigate(`/chats/${threadId}`);
  };

  // Hide anyone you are already chatting with so active chats never duplicate in discovery
  const activeChatIds = new Set(chats.map((c) => c.userId));
  const availableUsers = users.filter((u) => !activeChatIds.has(u.id));

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <InkButton to="/modes" variant="secondary" size="sm">
            Modes
          </InkButton>
          <InkButton to="/preferences" variant="ghost" size="sm" icon="sliders">
            Filters
          </InkButton>
        </div>
      </header>

      <div className={styles.bannerRow}>
        <div>
          <SpeechTag icon="eye-off" redDot shiver={false}>
            Blind Mode corkboard · zero photos
          </SpeechTag>
          <h1 className={styles.title}>Talk first, photos later.</h1>
          <p className={styles.sub}>
            1. Pick someone by their answers. &nbsp;2. Chat &amp; play games to loosen the knot.
            &nbsp;3. Photos only open when <strong>both</strong> of you tap Untie.
          </p>
        </div>
        <PixelScene
          scene="curtain"
          caption="Hover any card to tug the thread"
          stamp="Anonymous"
          tape
          tilt={1.6}
        />
      </div>

      <section className={styles.board} aria-label="Blind Mode matches corkboard">
        {availableUsers.length === 0 ? (
          <StateMoment
            kind="empty"
            title="You've already tied threads with everyone here."
            body="Open Chats to keep talking, play games, or untie a knot when you're ready."
            actionLabel="Open Chats"
            actionTo="/chats"
          />
        ) : (
          <>
            <div className={styles.boardThreads}>
              <Thread
                width={920}
                height={42}
                x1={120}
                y1={28}
                x2={800}
                y2={18}
                sag={hoveredId ? 6 : 22}
                tugged={Boolean(hoveredId)}
                seed="board-top-thread"
                endDots
              />
            </div>

            <div className={styles.grid}>
              {availableUsers.map((user, i) => {
                const chat = chats.find((c) => c.userId === user.id);
                const looseness = chat ? chat.knotLooseness : 0.12;
                const knotState = chat?.untied ? 'untied' : 'loosening';

                return (
                  <div
                    key={user.id}
                    className={i % 2 === 1 ? styles.stagger : ''}
                    onMouseEnter={() => setHoveredId(user.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <InkCard
                      seed={user.id}
                      attachment="pin"
                      tilt={i % 2 === 0 ? -1.4 : 1.5}
                      interactive
                    >
                      <div className={styles.cardTop}>
                        <div className={styles.nickRow}>
                          <DollAvatar seed={user.nickname} />
                          <div>
                            <div className={styles.nickname}>{user.nickname}</div>
                            <span className={styles.stamp}>
                              {user.pronouns} · {user.distance}
                            </span>
                          </div>
                        </div>
                        <Knot state={knotState} looseness={looseness} size={40} />
                      </div>

                      <div className={styles.whyBox}>
                        <strong style={{ fontSize: '0.72rem', fontFamily: 'var(--font-stamp)' }}>
                          WHY YOU TWO:
                        </strong>
                        <p style={{ marginTop: '0.2rem' }}>{user.whyYouTwo}</p>
                      </div>

                      <p className={styles.snippet}>&ldquo;{user.blindSnippet}&rdquo;</p>

                      <div className={styles.chips}>
                        {user.sharedInterests.map((interest) => (
                          <Chip key={interest} label={interest} interactive={false} />
                        ))}
                      </div>

                      <div className={styles.rhythmRow}>
                        <div>
                          <span className={styles.stamp}>Shared rhythm</span>
                          <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                            {chat?.untied
                              ? 'Knot untied'
                              : `Knot ${Math.round(looseness * 100)}% loose`}
                          </div>
                        </div>
                        <SparkScribble
                          values={user.rhythm}
                          seed={`rhythm-${user.id}`}
                          label={`Shared rhythm with ${user.nickname}`}
                        />
                      </div>

                      <div className={styles.cardActions}>
                        <span className={styles.stamp} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Icon name="lock" size={14} color="var(--thread-line)" />
                          Photos tucked
                        </span>
                        <InkButton
                          variant="primary"
                          size="sm"
                          onClick={() => openThread(user)}
                        >
                          Tie a thread
                        </InkButton>
                      </div>
                    </InkCard>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
