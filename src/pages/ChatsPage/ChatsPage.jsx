import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import styles from './ChatsPage.module.css';

export function ChatsPage() {
  const { chats } = useApp();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    let active = true;
    tangleService.getUsers().then((list) => {
      if (active) setUsers(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const userMap = new Map(users.map((u) => [u.id, u]));

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="loosening" looseness={0.4} label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <InkButton to="/profile" variant="ghost" size="sm">
            Profile
          </InkButton>
          <InkButton to="/safety" variant="ghost" size="sm" icon="shield">
            Safety
          </InkButton>
          <InkButton to="/blind" variant="secondary" size="sm">
            New match
          </InkButton>
        </div>
      </header>

      <SpeechTag icon="chat" redDot shiver={false}>
        {chats.length} conversations
      </SpeechTag>
      <h1 className={styles.title}>Your chats.</h1>
      <p style={{ color: 'var(--ink-soft)', marginBottom: '1.25rem', fontSize: 'var(--text-sm)' }}>
        <strong>Blind knot</strong> = photos still hidden. <strong>Revealed</strong> = photos open.
        Tap any chat to reply or play a game.
      </p>

      <div className={styles.list}>
        {chats.map((chat, idx) => {
          const user = userMap.get(chat.userId) || chat.peerMeta;
          if (!user) return null;
          const displayName = chat.mode === 'blind' && !chat.untied ? user.nickname : user.name;
          const lastMsg = chat.messages[chat.messages.length - 1];

          return (
            <Link key={chat.id} to={`/chats/${chat.id}`} className={styles.rowLink}>
              <InkCard
                seed={`inbox-${chat.id}`}
                tilt={idx % 2 === 0 ? -0.9 : 1.0}
                interactive
                shiver={false}
              >
                <div className={styles.rowInner}>
                  <div className={styles.rowMain}>
                    <div className={styles.nameLine}>
                      <span className={styles.name}>{displayName}</span>
                      {chat.unread ? <span className={styles.unreadDot} aria-label="Unread" /> : null}
                      <Chip
                        label={chat.untied ? 'Revealed' : 'Blind knot'}
                        icon={chat.untied ? 'eye' : 'eye-off'}
                        interactive={false}
                      />
                    </div>
                    <p className={styles.preview}>{lastMsg?.text || 'No messages yet'}</p>
                  </div>

                  <div className={styles.metaRight}>
                    <Knot
                      state={chat.untied ? 'untied' : 'loosening'}
                      looseness={chat.knotLooseness}
                      size={36}
                    />
                    <span className={styles.stamp}>{chat.lastActive}</span>
                  </div>
                </div>
              </InkCard>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
