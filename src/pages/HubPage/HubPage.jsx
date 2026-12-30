import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { hubService } from '../../services/hubService.js';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { PlaceCard } from '../../components/PlaceCard/PlaceCard.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { StateMoment } from '../../components/StateMoment/StateMoment.jsx';
import styles from './HubPage.module.css';

const DEFAULT_FORM = {
  title: '',
  kind: 'cafe',
  when_label: '',
  area_note: '',
  tip: '',
  vibe_score: 4,
  talk_score: 4,
  budget_score: 4
};

function DotInput({ label, value, onChange }) {
  return (
    <div className={styles.rateRow}>
      <span className={styles.label}>{label}</span>
      <div className={styles.dotBtnGroup} role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} out of 5`}
            className={`${styles.dotBtn} ${n <= value ? styles.dotBtnOn : ''}`}
            onClick={() => onChange(n)}
          />
        ))}
      </div>
    </div>
  );
}

export function HubPage() {
  const [searchParams] = useSearchParams();
  const { user, profile, signOut } = useAuth();
  const { hub, chats, togglePinPlace, sendMessage } = useApp();

  const initialTab = searchParams.get('tab') || 'discover';
  const [tab, setTab] = useState(initialTab); // 'my' | 'discover' | 'matches'
  const [places, setPlaces] = useState([]);
  const [myBoardIds, setMyBoardIds] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [selectedMatchId, setSelectedMatchId] = useState(searchParams.get('match') || null);
  const [sentHints, setSentHints] = useState({});

  const activeCity =
    hub.customCityLabel || profile?.city_label || 'Your city';

  useEffect(() => {
    let active = true;
    Promise.all([
      hubService.listPlaces(),
      tangleService.getUsers(),
      user ? hubService.listMyBoardIds(user.id) : Promise.resolve([])
    ]).then(([placeList, uList, remoteBoardIds]) => {
      if (!active) return;
      setPlaces(placeList);
      setUsers(uList);
      // Merge Supabase board ids with local pins so signed-out browsing also works
      setMyBoardIds(user && remoteBoardIds.length > 0 ? remoteBoardIds : hub.pinnedIds);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [user, hub.pinnedIds]);

  const handleToggleBoard = async (place) => {
    const exists = myBoardIds.includes(place.id);
    const nextIds = exists
      ? myBoardIds.filter((id) => id !== place.id)
      : [...myBoardIds, place.id];
    setMyBoardIds(nextIds);
    togglePinPlace(place.id);

    if (user) {
      if (exists) await hubService.removeFromBoard(user.id, place.id);
      else await hubService.addToBoard(user.id, place.id);
    }
    setNotice(exists ? `Removed "${place.title}" from your board.` : `Added "${place.title}" to your board.`);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    setNotice('');
    const payload = {
      ...form,
      title: form.title.trim(),
      when_label: form.when_label.trim() || 'Anytime',
      city_label: activeCity
    };
    const { data, error, localOnly } = await hubService.createPlace(payload, user?.id);
    setSaving(false);

    if (error) {
      setNotice(`Could not save card: ${error.message}`);
      return;
    }

    if (data) {
      setPlaces((prev) => [data, ...prev]);
      setMyBoardIds((prev) => [...prev, data.id]);
      togglePinPlace(data.id);
      setForm(DEFAULT_FORM);
      setShowCreate(false);
      setTab('my');
      setNotice(
        localOnly
          ? `Added "${data.title}" locally. Sign in anytime to save it for real on Supabase.`
          : `Posted "${data.title}" to the Hub and pinned it to your board!`
      );
    }
  };

  const handleSendHint = (matchUser, place) => {
    const key = `${matchUser.id}_${place.id}`;
    setSentHints((prev) => ({ ...prev, [key]: true }));
    const existingChat = chats.find((c) => c.userId === matchUser.id);
    if (existingChat) {
      sendMessage(
        existingChat.id,
        `Hint from your board: I'd actually love to go to "${place.title}" with you.`,
        { refLabel: 'board hint' }
      );
    }
    setNotice(`Sent a quiet hint to ${matchUser.name} about "${place.title}".`);
  };

  const myPlaces = places.filter((p) => myBoardIds.includes(p.id));
  const untiedChats = chats.filter((c) => c.untied);
  const untiedUsers = untiedChats
    .map((c) => users.find((u) => u.id === c.userId))
    .filter(Boolean);

  const activeMatch =
    untiedUsers.find((u) => u.id === selectedMatchId) || untiedUsers[0] || null;

  // Pick a small sample board for each untied match from the live Hub places
  const matchBoardPlaces = activeMatch
    ? places.slice(0, 3).filter((p, idx) => (idx + activeMatch.name.length) % 2 === 0 || idx === 0)
    : [];

  if (loading) {
    return (
      <main className={styles.page}>
        <StateMoment kind="loading" />
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {user ? (
            <InkButton variant="secondary" size="sm" onClick={signOut}>
              Sign out
            </InkButton>
          ) : (
            <InkButton to="/auth" variant="secondary" size="sm" icon="lock">
              Sign in
            </InkButton>
          )}
          <InkButton
            variant="primary"
            size="sm"
            onClick={() => {
              setShowCreate((prev) => !prev);
              setTab('my');
            }}
          >
            {showCreate ? 'Close form' : '+ Make a card'}
          </InkButton>
        </div>
      </header>

      <SpeechTag icon="pin" redDot shiver={false}>
        The Hub · {activeCity}
      </SpeechTag>
      <h1 className={styles.title}>Your board of places to go.</h1>
      <p className={styles.lead}>
        Build your own corkboard of cafes, gigs, and spots you&apos;d actually enjoy — or borrow
        cards others added with Tangle&apos;s couple ratings. Once you <strong>untie</strong> with
        someone, you can peek at each other&apos;s boards and drop a subtle hint.
      </p>

      {/* Incoming hint preview (shows the concept immediately) */}
      <div className={styles.hintsBanner} aria-label="Hints from matches">
        <span className={styles.stamp}>Hints on your board</span>
        <div className={styles.hintList}>
          <span>
            <strong>Mina</strong> tapped <em>Paper Cup Espresso</em> on your board — maybe go together?
          </span>
          {!user ? (
            <span className={styles.stamp}>
              Browsing offline — <Link to="/auth">sign in</Link> to save your cards to Supabase.
            </span>
          ) : null}
        </div>
      </div>

      {/* Simple 3-tab switcher */}
      <div className={styles.tabRow} role="tablist" aria-label="Hub views">
        <Chip
          label={`My board (${myPlaces.length})`}
          icon="pin"
          selected={tab === 'my'}
          redDot={tab === 'my'}
          onClick={() => setTab('my')}
        />
        <Chip
          label={`Discover spots (${places.length})`}
          icon="coffee"
          selected={tab === 'discover'}
          redDot={tab === 'discover'}
          onClick={() => setTab('discover')}
        />
        <Chip
          label={`Match boards (${untiedUsers.length})`}
          icon="heart"
          selected={tab === 'matches'}
          redDot={tab === 'matches'}
          onClick={() => setTab('matches')}
        />
      </div>

      {notice ? (
        <div className={styles.statusMsg} role="status">
          {notice}
        </div>
      ) : null}

      {/* Create-your-own Hub card form */}
      {showCreate ? (
        <div style={{ marginBottom: '1.75rem' }}>
          <InkCard seed="create-place" attachment="tape" tilt={-0.4} shiver={false}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', marginBottom: '0.85rem' }}>
              Make a place card
            </h2>
            <form onSubmit={handleCreate}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="p-title" className={styles.label}>
                    Place or event name
                  </label>
                  <input
                    id="p-title"
                    type="text"
                    required
                    maxLength={80}
                    placeholder="e.g. Corner Bookshop Rooftop"
                    className={styles.input}
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="p-kind" className={styles.label}>
                    Type
                  </label>
                  <select
                    id="p-kind"
                    className={styles.select}
                    value={form.kind}
                    onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value }))}
                  >
                    <option value="cafe">Cafe</option>
                    <option value="concert">Concert / Movie</option>
                    <option value="event">Event / Market</option>
                    <option value="activity">Activity</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="p-when" className={styles.label}>
                    When / hours
                  </label>
                  <input
                    id="p-when"
                    type="text"
                    placeholder="e.g. Fri evenings, till 10 p.m."
                    className={styles.input}
                    value={form.when_label}
                    onChange={(e) => setForm((f) => ({ ...f, when_label: e.target.value }))}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="p-tip" className={styles.label}>
                    One-line couple tip
                  </label>
                  <input
                    id="p-tip"
                    type="text"
                    placeholder="Why it works for two people…"
                    className={styles.input}
                    value={form.tip}
                    onChange={(e) => setForm((f) => ({ ...f, tip: e.target.value }))}
                  />
                </div>
              </div>

              <div className={styles.field} style={{ marginBottom: '1rem' }}>
                <label htmlFor="p-note" className={styles.label}>
                  Extra note (optional)
                </label>
                <textarea
                  id="p-note"
                  className={styles.textarea}
                  placeholder="Parking, seating, what to order…"
                  value={form.area_note}
                  onChange={(e) => setForm((f) => ({ ...f, area_note: e.target.value }))}
                />
              </div>

              <div className={styles.ratingPicker} style={{ marginBottom: '1rem' }}>
                <span className={styles.stamp}>Tangle couple rating (click dots)</span>
                <DotInput
                  label="Vibe"
                  value={form.vibe_score}
                  onChange={(v) => setForm((f) => ({ ...f, vibe_score: v }))}
                />
                <DotInput
                  label="Easy to talk"
                  value={form.talk_score}
                  onChange={(v) => setForm((f) => ({ ...f, talk_score: v }))}
                />
                <DotInput
                  label="Budget friendly"
                  value={form.budget_score}
                  onChange={(v) => setForm((f) => ({ ...f, budget_score: v }))}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <InkButton type="submit" variant="primary" disabled={saving || !form.title.trim()}>
                  {saving ? 'Pinning…' : 'Post & add to my board'}
                </InkButton>
                <InkButton variant="ghost" onClick={() => setShowCreate(false)}>
                  Cancel
                </InkButton>
              </div>
            </form>
          </InkCard>
        </div>
      ) : null}

      {/* TAB 1: My Board */}
      {tab === 'my' ? (
        myPlaces.length === 0 ? (
          <StateMoment
            kind="empty"
            title="Your board is empty right now."
            body="Make your own card above or grab a spot from Discover spots."
            actionLabel="Browse suggested spots"
            onAction={() => setTab('discover')}
          />
        ) : (
          <section className={styles.grid} aria-label="My saved board cards">
            {myPlaces.map((place, i) => (
              <PlaceCard
                key={place.id}
                place={place}
                badge="On my board"
                actionLabel="Remove"
                actionVariant="secondary"
                onAction={handleToggleBoard}
                tilt={i % 2 === 0 ? -0.9 : 1.0}
              />
            ))}
          </section>
        )
      ) : null}

      {/* TAB 2: Discover spots (from Supabase hub_places) */}
      {tab === 'discover' ? (
        <section className={styles.grid} aria-label="Suggested and community spots">
          {places.map((place, i) => {
            const onBoard = myBoardIds.includes(place.id);
            return (
              <PlaceCard
                key={place.id}
                place={place}
                badge={onBoard ? 'On my board' : place.is_featured ? 'Tangle pick' : 'Community'}
                actionLabel={onBoard ? 'Remove from board' : 'Put on my board'}
                actionVariant={onBoard ? 'secondary' : 'primary'}
                onAction={handleToggleBoard}
                tilt={i % 2 === 0 ? -0.8 : 0.9}
              />
            );
          })}
        </section>
      ) : null}

      {/* TAB 3: Untied Match Boards */}
      {tab === 'matches' ? (
        untiedUsers.length === 0 ? (
          <StateMoment
            kind="empty"
            title="No unlocked boards yet."
            body="Once you and a match both tap Untie in chat, their board shows up here so you can send hints."
            actionLabel="Open Chats"
            actionTo="/chats"
          />
        ) : (
          <>
            <div className={styles.matchRow}>
              {untiedUsers.map((u) => (
                <Chip
                  key={u.id}
                  label={`${u.name}'s board`}
                  selected={activeMatch?.id === u.id}
                  redDot={activeMatch?.id === u.id}
                  onClick={() => setSelectedMatchId(u.id)}
                />
              ))}
            </div>
            <p className={styles.lead}>
              Only people you&apos;ve <strong>untied</strong> with appear here. Tap{' '}
              <strong>Send hint</strong> on a place you&apos;d like to try together.
            </p>
            <section className={styles.grid} aria-label={`${activeMatch?.name}'s board`}>
              {matchBoardPlaces.map((place, i) => {
                const key = `${activeMatch.id}_${place.id}`;
                const hinted = Boolean(sentHints[key]);
                return (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    badge={hinted ? 'Hint sent' : `${activeMatch.name}'s pick`}
                    actionLabel={hinted ? 'Hint sent' : "Send hint: I'd go"}
                    actionVariant={hinted ? 'secondary' : 'primary'}
                    onAction={() => {
                      if (!hinted) handleSendHint(activeMatch, place);
                    }}
                    secondaryNote="Sends a quiet note in chat"
                    tilt={i % 2 === 0 ? -0.9 : 1.0}
                  />
                );
              })}
            </section>
          </>
        )
      ) : null}
    </main>
  );
}
