import { useState } from 'react';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { Thread } from '../../components/Thread/Thread.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { Icon, ICON_NAMES } from '../../components/Icon/Icon.jsx';
import { SparkScribble } from '../../components/SparkScribble/SparkScribble.jsx';
import { useShiver } from '../../utils/shiver.jsx';
import styles from './KitchenSinkPage.module.css';

const SWATCHES = [
  { name: 'Paper', hex: '#EDEAE4', note: 'Canvas — never pure white' },
  { name: 'Paper Bright', hex: '#F5F2EC', note: 'Sticker surface lift' },
  { name: 'Paper Shade', hex: '#DED8CE', note: 'Tape & underlays' },
  { name: 'Ink', hex: '#111111', note: 'Copy, outlines, hard shadows' },
  { name: 'Ink Soft', hex: '#544F47', note: 'Body copy (6.4:1+ AA)' },
  { name: 'Thread Red', hex: '#C93325', note: 'Sole UI accent & CTA slab' },
  { name: 'Periwinkle', hex: '#9FB0DE', note: 'Illustrations ONLY' },
  { name: 'Lavender', hex: '#C9BEE3', note: 'Illustrations ONLY' }
];

const INITIAL_CHIPS = [
  { id: 'coffee', label: 'Late-night coffee', icon: 'coffee', selected: true, soft: false },
  { id: 'vinyl', label: 'Record shops', icon: 'music', selected: false, soft: false },
  { id: 'rain', label: 'Rain walks', icon: 'umbrella', selected: true, soft: true },
  { id: 'dice', label: 'Board-game nerds', icon: 'dice', selected: false, soft: false },
  { id: 'shows', label: 'Basement gigs', icon: 'ticket', selected: false, soft: true }
];

export function KitchenSinkPage() {
  const { enabled, reducedMotion, toggle } = useShiver();
  const [looseness, setLooseness] = useState(0.32);
  const [chips, setChips] = useState(INITIAL_CHIPS);
  const [tugged, setTugged] = useState(false);

  const toggleChip = (id) => {
    setChips((prev) =>
      prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c))
    );
  };

  const toggleSoft = (id) => {
    setChips((prev) =>
      prev.map((c) => (c.id === id ? { ...c, soft: !c.soft } : c))
    );
  };

  const knotState = looseness >= 1 ? 'untied' : looseness > 0 ? 'loosening' : 'tied';

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.brandLockup}>
          <Knot size={38} state="tied" label="Tangle knot brand mark" />
          <div>
            <div className={styles.brandWord}>Tangle</div>
            <div className={styles.stamp}>Phase 01 — Kitchen Sink</div>
          </div>
        </div>

        <div className={styles.row}>
          <SpeechTag redDot tail="none">
            {reducedMotion
              ? 'OS reduced motion active'
              : enabled
                ? 'Line boil: ON (~6 fps)'
                : 'Line boil: OFF'}
          </SpeechTag>
          <InkButton
            variant="secondary"
            size="sm"
            onClick={toggle}
            disabled={reducedMotion}
            aria-pressed={enabled}
          >
            {enabled ? 'Pause shiver' : 'Turn shiver on'}
          </InkButton>
        </div>
      </header>

      <section className={styles.hero}>
        <div>
          <SpeechTag icon="scissors" tail="bottom-left">
            Specimen sheet, not a dashboard
          </SpeechTag>
          <h1 className={styles.headline} style={{ marginTop: '0.85rem' }}>
            Paper, ink, and one <span className={styles.redWord}>red</span> thread.
          </h1>
          <p className={styles.lead}>
            Everything below is the handmade kit powering Tangle: wobbly borders, hard offset
            shadows, boiling-line motion, and zero emojis or stock gradients.
          </p>
        </div>

        <div className={styles.heroAside}>
          <InkCard seed="hero-note" attachment="tape" tilt={1.8}>
            <span className={styles.stamp}>Global motion switch</span>
            <p className={styles.heroNoteText}>
              Borders boil via three pre-baked SVG displacement seeds while inner text stays crisp.
              Turn it off anytime — or let your OS reduced-motion setting pause it automatically.
            </p>
          </InkCard>
          <div className={styles.row}>
            <InkButton variant="primary" onClick={() => setLooseness(looseness >= 1 ? 0 : 1)}>
              {looseness >= 1 ? 'Re-tie the knot' : 'Untie the demo'}
            </InkButton>
            <InkButton variant="secondary" onClick={toggle} disabled={reducedMotion}>
              {enabled ? 'Freeze paper' : 'Wake paper'}
            </InkButton>
          </div>
        </div>
      </section>

      <div className={styles.threadDivider}>
        <Thread
          width={960}
          height={66}
          x1={8}
          y1={36}
          x2={952}
          y2={28}
          sag={24}
          loops={1}
          seed="hero-divider"
          drawOnScroll
          endDots
          label="Hand-drawn red thread weaving across the page"
        />
      </div>

      {/* Palette & Type */}
      <section className={styles.section} aria-labelledby="palette-heading">
        <div className={styles.sectionHead}>
          <h2 id="palette-heading" className={styles.sectionTitle}>
            Strict ink &amp; paper
          </h2>
          <span className={styles.stamp}>01 / Tokens</span>
        </div>

        <div className={styles.collage}>
          <InkCard seed="palette-card" attachment="pin" tilt={-1.1}>
            <div className={styles.swatchList}>
              {SWATCHES.map((sw) => (
                <div key={sw.name} className={styles.swatch}>
                  <div
                    className={styles.swatchBlock}
                    style={{ backgroundColor: sw.hex }}
                    aria-hidden="true"
                  />
                  <span className={styles.swatchName}>{sw.name}</span>
                  <span className={styles.swatchMeta}>{sw.hex}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--ink-soft)' }}>{sw.note}</span>
                </div>
              ))}
            </div>
          </InkCard>

          <InkCard seed="type-card" attachment="tape" tilt={1.6} className={styles.collageStagger}>
            <span className={styles.stamp}>Bricolage Grotesque + Atkinson Hyperlegible</span>
            <p className={styles.typeSpecimenDisplay}>
              No swiping.
              <br />
              Just passing notes.
            </p>
            <p className={styles.typeSpecimenBody}>
              Body copy uses Atkinson Hyperlegible in warm mid-gray (#544F47) with generous line
              height so even 3 a.m. confessions stay easy to read on a cramped phone screen.
              Small counters like <span className={styles.stamp}>Question 7 of 40</span> use IBM
              Plex Mono sparingly like a rubber stamp.
            </p>
          </InkCard>
        </div>
      </section>

      {/* Knot & Thread tug demo */}
      <section className={styles.section} aria-labelledby="knot-heading">
        <div className={styles.sectionHead}>
          <h2 id="knot-heading" className={styles.sectionTitle}>
            The knot &amp; the tug
          </h2>
          <span className={styles.stamp}>02 / Brand mark + reveal mechanic</span>
        </div>

        <div className={styles.collage}>
          <InkCard seed="knot-card" attachment="tape" tilt={-1.4}>
            <span className={styles.stamp}>Blind Mode reveal state</span>
            <div className={styles.knotStage}>
              <Knot state={knotState} looseness={looseness} size={78} />
              <div style={{ flex: 1 }}>
                <div className={styles.cardTitle} style={{ marginTop: 0 }}>
                  {knotState === 'untied'
                    ? 'Untied — photos show'
                    : knotState === 'loosening'
                      ? `Loosening (${Math.round(looseness * 100)}%)`
                      : 'Tied tight'}
                </div>
                <p className={styles.cardBody}>
                  As two people talk and trade games, the knot loosens. Neither side gets
                  pressured; it only opens when both tap Untie.
                </p>
              </div>
            </div>
            <div className={styles.sliderWrap}>
              <label htmlFor="knot-slider" className={styles.stamp}>
                Drag to loosen the knot
              </label>
              <input
                id="knot-slider"
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={looseness}
                onChange={(e) => setLooseness(Number(e.target.value))}
                className={styles.slider}
              />
            </div>
          </InkCard>

          <InkCard seed="tug-card" tone="paper" attachment="pin" tilt={1.3}>
            <span className={styles.stamp}>Hover to tug the thread</span>
            <div
              className={styles.tugDemo}
              style={{ marginTop: 'var(--space-4)' }}
              onMouseEnter={() => setTugged(true)}
              onMouseLeave={() => setTugged(false)}
            >
              <InkCard seed="match-a" shadow="sm" tilt={-1.9} interactive>
                <span className={styles.stamp}>Blind #14</span>
                <div className={styles.cardTitle}>moth_tea</div>
                <SparkScribble seed="spark-a" values={[0.3, 0.55, 0.4, 0.85, 0.72, 0.94]} />
              </InkCard>
              <Thread
                width={120}
                height={48}
                x1={2}
                y1={24}
                x2={118}
                y2={24}
                sag={tugged ? 4 : 22}
                tugged={tugged}
                seed="tug-link"
                endDots
              />
              <InkCard seed="match-b" shadow="sm" tilt={1.7} interactive>
                <span className={styles.stamp}>Blind #22</span>
                <div className={styles.cardTitle}>toast_radio</div>
                <SparkScribble seed="spark-b" values={[0.5, 0.35, 0.65, 0.52, 0.88, 0.7]} />
              </InkCard>
            </div>
            <p className={styles.cardBody} style={{ marginTop: 'var(--space-4)' }}>
              {tugged
                ? 'Thread pulled tight — both cards feel the tug.'
                : 'Rest your cursor over either note card to pull the red string taut.'}
            </p>
          </InkCard>
        </div>
      </section>

      {/* Buttons, Chips, SpeechTags */}
      <section className={styles.section} aria-labelledby="controls-heading">
        <div className={styles.sectionHead}>
          <h2 id="controls-heading" className={styles.sectionTitle}>
            Stickers, slabs &amp; pills
          </h2>
          <span className={styles.stamp}>03 / Controls (44px+ hit targets)</span>
        </div>

        <div className={styles.tripleLoose}>
          <InkCard seed="btn-card" tilt={-1.2}>
            <span className={styles.stamp}>InkButton</span>
            <div className={styles.row} style={{ marginTop: 'var(--space-4)' }}>
              <InkButton variant="primary">Send a thread</InkButton>
              <InkButton variant="secondary">Pin to plan</InkButton>
              <InkButton variant="ink" icon="eye-off">
                Keep it blind
              </InkButton>
              <InkButton variant="ghost" icon="flag">
                Skip calmly
              </InkButton>
            </div>
          </InkCard>

          <InkCard seed="chip-card" attachment="tape" tilt={1.1} className={styles.midDrop}>
            <span className={styles.stamp}>Chip — click to toggle, double-click for soft</span>
            <div className={styles.row} style={{ marginTop: 'var(--space-4)', gap: '0.6rem' }}>
              {chips.map((c) => (
                <div key={c.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Chip
                    label={c.label}
                    icon={c.icon}
                    selected={c.selected}
                    soft={c.soft}
                    seed={c.id}
                    onClick={() => toggleChip(c.id)}
                  />
                  <button
                    type="button"
                    onClick={() => toggleSoft(c.id)}
                    title={`Toggle soft preference for ${c.label}`}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '4px',
                      fontFamily: 'var(--font-stamp)',
                      fontSize: '0.65rem',
                      color: c.soft ? 'var(--thread)' : 'var(--ink-muted)',
                      textDecoration: 'underline'
                    }}
                  >
                    {c.soft ? 'soft' : '+soft'}
                  </button>
                </div>
              ))}
            </div>
            <p className={styles.cardBody} style={{ marginTop: 'var(--space-4)' }}>
              Filled black pill means selected. Dashed “soft” means “prefer this, don&apos;t filter
              out real humans over it.”
            </p>
          </InkCard>

          <InkCard seed="tag-card" tone="shade" tilt={-1.7}>
            <span className={styles.stamp}>SpeechTag</span>
            <div
              className={styles.row}
              style={{ marginTop: 'var(--space-4)', flexDirection: 'column', alignItems: 'flex-start' }}
            >
              <SpeechTag tail="bottom-left" redDot>
                you both hate brunch queues
              </SpeechTag>
              <SpeechTag tail="bottom-right" icon="lock" tilt={1.8}>
                not recorded. moderated.
              </SpeechTag>
              <SpeechTag tail="top-left" icon="coffee" tilt={-0.8}>
                0.4 km from both of you
              </SpeechTag>
            </div>
          </InkCard>
        </div>
      </section>

      {/* Hand-drawn icons */}
      <section className={styles.section} aria-labelledby="icons-heading">
        <div className={styles.sectionHead}>
          <h2 id="icons-heading" className={styles.sectionTitle}>
            Drawn by hand, zero emojis
          </h2>
          <span className={styles.stamp}>04 / {ICON_NAMES.length} custom SVG icons</span>
        </div>

        <InkCard seed="icons-sheet" attachment="pin" tilt={0.7}>
          <div className={styles.iconGrid}>
            {ICON_NAMES.map((name, idx) => (
              <div key={name} className={styles.iconCell}>
                <Icon
                  name={name}
                  size={24}
                  color={idx % 5 === 0 ? 'var(--thread-line)' : 'var(--ink)'}
                />
                <span className={styles.iconName}>{name}</span>
              </div>
            ))}
          </div>
        </InkCard>
      </section>

      <footer className={styles.footerNote}>
        <span>Tangle prototype — Phase 1 foundation ready.</span>
        <span className={styles.stamp}>Next: Phase 2 landing collage &amp; 40-question flow</span>
      </footer>
    </main>
  );
}
