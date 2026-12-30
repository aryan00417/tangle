import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { TornFrame } from '../../components/TornFrame/TornFrame.jsx';
import { StateMoment } from '../../components/StateMoment/StateMoment.jsx';

export function PersonProfilePage() {
  const { userId } = useParams();
  const { chats } = useApp();
  const [users, setUsers] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    tangleService.getUsers().then((list) => {
      if (!active) return;
      setUsers(list);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!loaded) {
    return (
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1rem 7rem' }}>
        <StateMoment kind="loading" />
      </main>
    );
  }

  const chat = chats.find((c) => c.userId === userId);
  const user = users.find((u) => u.id === userId) || chat?.peerMeta;

  if (!user) {
    return (
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1rem 7rem' }}>
        <StateMoment
          kind="error"
          title="Couldn't find that profile."
          actionLabel="Back to Chats"
          actionTo="/chats"
        />
      </main>
    );
  }

  const isRevealed = !chat || chat.untied || chat.mode === 'classic';
  const backPath = chat ? `/chats/${chat.id}` : '/chats';

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '1.25rem 1rem 7.5rem' }}>
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '1.25rem'
        }}
      >
        <Link
          to={backPath}
          style={{
            minHeight: 44,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontFamily: 'var(--font-stamp)',
            fontSize: '0.8rem',
            textDecoration: 'none'
          }}
        >
          ← Back to chat
        </Link>
        <SpeechTag icon={isRevealed ? 'eye' : 'eye-off'} shiver={false}>
          {isRevealed ? 'Profile open' : 'Blind card only'}
        </SpeechTag>
      </header>

      {isRevealed ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)', lineHeight: 0.94 }}>
              {user.name}
              {user.age ? `, ${user.age}` : ''}
            </h1>
            <p style={{ fontFamily: 'var(--font-stamp)', fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: '0.35rem' }}>
              {user.pronouns ? `${user.pronouns} · ` : ''}
              {user.distance || 'nearby'}
              {user.moodLabel ? ` · ${user.moodLabel}` : ''}
            </p>
          </div>

          <div style={{ maxWidth: 360 }}>
            <TornFrame
              variant={user.portraitScene || 'rain_window'}
              caption={user.moodLabel || user.name}
              stamp="Profile"
              seed={`pp-${user.id}`}
              tape
            />
          </div>

          {user.classicBlocks?.length ? (
            user.classicBlocks
              .filter((b) => b.type !== 'photo')
              .map((block, idx) => (
                <InkCard
                  key={block.id}
                  seed={`pp-${user.id}-${block.id}`}
                  tilt={idx % 2 === 0 ? -0.8 : 0.9}
                  shiver={false}
                >
                  {block.label ? (
                    <span style={{ fontFamily: 'var(--font-stamp)', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                      {block.label}
                    </span>
                  ) : null}
                  {block.text ? (
                    <p style={{ marginTop: '0.35rem', fontWeight: block.type === 'sticker' ? 800 : 400 }}>
                      {block.text}
                    </p>
                  ) : null}
                  {block.transcript ? (
                    <p style={{ marginTop: '0.35rem', color: 'var(--ink-soft)' }}>
                      Voice note: &ldquo;{block.transcript}&rdquo;
                    </p>
                  ) : null}
                  {block.items ? (
                    <ul style={{ marginTop: '0.4rem', paddingLeft: '1.2rem' }}>
                      {block.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  ) : null}
                </InkCard>
              ))
          ) : null}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <InkButton to={`/hub?tab=matches&match=${user.id}`} variant="primary" size="sm">
              See their Hub board
            </InkButton>
            <InkButton to={backPath} variant="secondary" size="sm">
              Back to chat
            </InkButton>
          </div>
        </div>
      ) : (
        <InkCard seed={`pp-blind-${user.id}`} attachment="tape" tilt={-0.7} shiver={false}>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>{user.nickname}</h1>
          <p style={{ fontFamily: 'var(--font-stamp)', fontSize: '0.75rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
            Photos stay hidden until both of you tap Untie in chat.
          </p>
          {user.whyYouTwo ? (
            <p style={{ marginBottom: '0.85rem', borderLeft: '3px solid var(--thread-line)', paddingLeft: '0.7rem' }}>
              {user.whyYouTwo}
            </p>
          ) : null}
          {user.blindSnippet ? (
            <p style={{ color: 'var(--ink-soft)', marginBottom: '1rem' }}>
              &ldquo;{user.blindSnippet}&rdquo;
            </p>
          ) : null}
          {user.sharedInterests ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.2rem' }}>
              {user.sharedInterests.map((it) => (
                <Chip key={it} label={it} interactive={false} />
              ))}
            </div>
          ) : null}
          <InkButton to={backPath} variant="primary" size="sm">
            Back to chat
          </InkButton>
        </InkCard>
      )}
    </main>
  );
}
