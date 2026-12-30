import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { ChatBubble, TypingLine } from '../../components/ChatBubble/ChatBubble.jsx';
import { GameCard } from '../../components/GameCard/GameCard.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { TornFrame } from '../../components/TornFrame/TornFrame.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import styles from './ChatRoomPage.module.css';

export function ChatRoomPage() {
  const { threadId } = useParams();
  const { chats, sendMessage, appendMockReply, markRead, toggleUntie } = useApp();
  const [users, setUsers] = useState([]);
  const [games, setGames] = useState(null);
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [activeGame, setActiveGame] = useState(null);
  const [showPortrait, setShowPortrait] = useState(false);
  const streamRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([tangleService.getUsers(), tangleService.getGames()]).then(([uList, gData]) => {
      if (!active) return;
      setUsers(uList);
      setGames(gData);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    markRead(threadId);
    setActiveGame(null);
    setTrayOpen(false);
    setShowPortrait(false);
  }, [threadId, markRead]);

  const chat = chats.find((c) => c.id === threadId);
  const user = users.find((u) => u.id === chat?.userId) || chat?.peerMeta;

  // Scroll ONLY the internal chat box so the input bar & page never jump
  useEffect(() => {
    const el = streamRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [chat?.messages.length, isTyping]);

  if (!chat || !user) {
    return (
      <main className={styles.page}>
        <div className={styles.emptyCard}>
          <p className={styles.sub}>Thread not found.</p>
          <div style={{ marginTop: '0.8rem' }}>
            <InkButton to="/chats" variant="secondary" size="sm">
              Back to inbox
            </InkButton>
          </div>
        </div>
      </main>
    );
  }

  const displayName = chat.mode === 'blind' && !chat.untied ? user.nickname : user.name;
  const loosenPct = Math.round(chat.knotLooseness * 100);

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(chat.id, draft);
    setDraft('');
    setIsTyping(true);
    window.setTimeout(() => {
      appendMockReply(chat.id);
      setIsTyping(false);
    }, 950);
  };

  const handleGameComplete = (summary) => {
    sendMessage(chat.id, summary, { refLabel: 'game' });
    setIsTyping(true);
    window.setTimeout(() => {
      appendMockReply(chat.id, 'Okay rematch in a second — also that loosened the knot.');
      setIsTyping(false);
    }, 900);
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to="/chats" className={styles.back} aria-label="Back to chats">
          ←
        </Link>
        <Link
          to={`/person/${user.id}`}
          className={styles.identity}
          style={{ textDecoration: 'none' }}
          title="View profile"
        >
          <div className={styles.name}>{displayName}</div>
          <div className={styles.sub}>
            {chat.untied ? `Tap to view profile · ${user.distance}` : `Blind · tap for card · ${loosenPct}%`}
          </div>
        </Link>
        <InkButton to={`/person/${user.id}`} variant="ghost" size="sm">
          Profile
        </InkButton>
      </header>

      {chat.mode === 'blind' ? (
        <div className={styles.knotStrip}>
          <div className={styles.knotLeft}>
            <Icon
              name={chat.untied ? 'eye' : 'lock'}
              size={15}
              color="var(--thread-line)"
            />
            <span>
              {chat.untied
                ? `Unlocked: ${user.name}`
                : chat.myUntie
                  ? 'Waiting on them — no rush.'
                  : chat.theirUntie
                    ? `${user.nickname} is ready to untie.`
                    : 'Both tap Untie to see photos.'}
            </span>
          </div>

          {chat.untied ? (
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <InkButton
                to={`/hub?tab=matches&match=${user.id}`}
                variant="primary"
                size="sm"
              >
                Their board
              </InkButton>
              <InkButton
                variant="secondary"
                size="sm"
                onClick={() => setShowPortrait((prev) => !prev)}
              >
                {showPortrait ? 'Hide photo' : 'Photo'}
              </InkButton>
            </div>
          ) : (
            <InkButton
              variant={chat.myUntie ? 'ghost' : 'primary'}
              size="sm"
              onClick={() => toggleUntie(chat.id)}
            >
              {chat.myUntie ? 'Keep tied' : 'Untie'}
            </InkButton>
          )}
        </div>
      ) : null}

      {chat.untied && showPortrait ? (
        <div className={styles.revealPanel}>
          <TornFrame
            variant={user.portraitScene}
            caption={`${user.name}, ${user.age}`}
            stamp="Revealed"
            seed={`rev-${user.id}`}
            tape={false}
          />
        </div>
      ) : null}

      <section ref={streamRef} className={styles.stream} aria-label="Messages">
        {chat.messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isTyping ? <TypingLine label="writing back" /> : null}
      </section>

      {activeGame && games ? (
        <div className={styles.gameOverlay}>
          <GameCard
            type={activeGame}
            data={games[activeGame]}
            partnerName={displayName}
            onComplete={handleGameComplete}
            onClose={() => setActiveGame(null)}
          />
        </div>
      ) : null}

      {trayOpen && !activeGame ? (
        <div className={styles.gamesTray} aria-label="In-chat games">
          <div className={styles.trayPills}>
            <Chip
              label="Two Truths & a Lie"
              icon="dice"
              onClick={() => {
                setActiveGame('twoTruths');
                setTrayOpen(false);
              }}
            />
            <Chip
              label="Would You Rather"
              icon="note"
              onClick={() => {
                setActiveGame('wouldYouRather');
                setTrayOpen(false);
              }}
            />
            <Chip
              label="Know Me Quiz"
              icon="heart"
              onClick={() => {
                setActiveGame('knowMe');
                setTrayOpen(false);
              }}
            />
          </div>
          <span className={styles.trayMore}>
            More coming later: Finish-the-Sentence, 20 Questions, Draw-and-Guess, Playlist game.
          </span>
        </div>
      ) : null}

      <form className={styles.dock} onSubmit={handleSend}>
        <button
          type="button"
          className={`${styles.gamesToggle} ${trayOpen || activeGame ? styles.gamesToggleActive : ''}`}
          aria-label="Play a game"
          aria-expanded={trayOpen}
          title="Play a game"
          onClick={() => {
            if (activeGame) {
              setActiveGame(null);
              setTrayOpen(true);
            } else {
              setTrayOpen((prev) => !prev);
            }
          }}
        >
          <Icon
            name="dice"
            size={20}
            color={trayOpen || activeGame ? 'var(--paper-bright)' : 'var(--ink)'}
          />
        </button>

        <label htmlFor="chat-input" className="sr-only">
          Write a message
        </label>
        <input
          id="chat-input"
          type="text"
          className={styles.input}
          placeholder={`Message ${displayName}…`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />

        <button type="submit" className={styles.sendBtn} aria-label="Send message">
          <Knot size={24} showInkOutline={false} label="" />
        </button>
      </form>
    </main>
  );
}
