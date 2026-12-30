import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tangleService } from '../../services/tangleService.js';
import { useApp } from '../../context/AppContext.jsx';
import { InkCard } from '../../components/InkCard/InkCard.jsx';
import { InkButton } from '../../components/InkButton/InkButton.jsx';
import { Knot } from '../../components/Knot/Knot.jsx';
import { SpeechTag } from '../../components/SpeechTag/SpeechTag.jsx';
import { PixelScene } from '../../components/PixelScene/PixelScene.jsx';
import { TornFrame } from '../../components/TornFrame/TornFrame.jsx';
import { Icon } from '../../components/Icon/Icon.jsx';
import { Chip } from '../../components/Chip/Chip.jsx';
import styles from './RoulettePage.module.css';

export function RoulettePage() {
  const navigate = useNavigate();
  const { startBlindThread, blockUser, submitReport } = useApp();
  const [pool, setPool] = useState([]);
  const [stage, setStage] = useState('consent'); // consent | waiting | call | post
  const [is18, setIs18] = useState(false);
  const [consented, setConsented] = useState(false);
  const [peerIdx, setPeerIdx] = useState(0);
  const [uncovered, setUncovered] = useState(false);
  const [notice, setNotice] = useState('');
  const [seconds, setSeconds] = useState(0);

  // Real camera & microphone permission state
  const [camStatus, setCamStatus] = useState('idle'); // idle | asking | granted | denied | unsupported
  const [camError, setCamError] = useState('');
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);

  const streamRef = useRef(null);
  const videoElRef = useRef(null);
  const timerRef = useRef(null);

  const stopMedia = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoElRef.current) {
      videoElRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    tangleService.getGames().then((data) => {
      if (active) setPool(data.roulettePool || []);
    });
    return () => {
      active = false;
      stopMedia();
    };
  }, [stopMedia]);

  // Attach live stream to <video> whenever call stage mounts
  useEffect(() => {
    if (stage === 'call' && videoElRef.current && streamRef.current) {
      videoElRef.current.srcObject = streamRef.current;
    }
  }, [stage, camOn, camStatus]);

  useEffect(() => {
    if (stage === 'waiting') {
      timerRef.current = window.setTimeout(() => {
        setUncovered(false);
        setSeconds(0);
        setNotice('');
        setStage('call');
      }, 1500);
      return () => window.clearTimeout(timerRef.current);
    }
    return undefined;
  }, [stage, peerIdx]);

  useEffect(() => {
    if (stage !== 'call') return undefined;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  const requestCameraAndStart = async () => {
    setCamError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCamStatus('unsupported');
      setCamError('This browser does not expose camera access. You can still preview in mock mode.');
      return;
    }

    setCamStatus('asking');
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      stopMedia();
      streamRef.current = media;
      setCamStatus('granted');
      setCamOn(true);
      setMicOn(true);
      setStage('waiting');
    } catch (err) {
      setCamStatus('denied');
      if (err && err.name === 'NotAllowedError') {
        setCamError('Camera or mic permission was blocked. Allow it in your browser bar, or continue in mock mode below.');
      } else if (err && err.name === 'NotFoundError') {
        setCamError('No camera or microphone found on this device. You can still preview Roulette in mock mode.');
      } else {
        setCamError('Could not turn on the camera right now. You can retry or preview in mock mode.');
      }
    }
  };

  const toggleCam = () => {
    const stream = streamRef.current;
    const next = !camOn;
    setCamOn(next);
    if (stream) {
      stream.getVideoTracks().forEach((t) => {
        t.enabled = next;
      });
    }
  };

  const toggleMic = () => {
    const stream = streamRef.current;
    const next = !micOn;
    setMicOn(next);
    if (stream) {
      stream.getAudioTracks().forEach((t) => {
        t.enabled = next;
      });
    }
  };

  const peer = pool[peerIdx % Math.max(1, pool.length)];

  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  };

  const handleSkip = () => {
    setUncovered(false);
    setPeerIdx((p) => p + 1);
    setStage('waiting');
  };

  const handleEndCall = () => {
    stopMedia();
    setStage('post');
  };

  const handleLeaveToConsent = () => {
    stopMedia();
    setCamStatus('idle');
    setStage('consent');
  };

  const handleReport = () => {
    stopMedia();
    submitReport(peer?.nickname || 'caller', 'Reported during Video Roulette');
    setNotice(`Reported ${peer?.nickname || 'caller'}. Logged in Safety & settings. Call ended.`);
    setStage('post');
  };

  const handleBlock = () => {
    stopMedia();
    blockUser(peer?.nickname || 'caller');
    setNotice(`Blocked ${peer?.nickname || 'caller'}. Added to your block list in Safety.`);
    setStage('post');
  };

  const handleTieThread = () => {
    stopMedia();
    if (!peer) return;
    const threadId = startBlindThread({
      id: `u_${peer.id}`,
      nickname: peer.nickname,
      name: peer.nickname,
      distance: peer.distance,
      portraitScene: peer.variant,
      moodLabel: peer.vibe
    });
    navigate(`/chats/${threadId}`);
  };

  const ready = is18 && consented && pool.length > 0;

  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link to="/" className={styles.brand} onClick={stopMedia}>
          <Knot size={30} state="tied" label="Tangle home" />
          <span>Tangle</span>
        </Link>
        <SpeechTag icon="shield" shiver={false}>
          Not recorded · Moderated
        </SpeechTag>
      </header>

      {stage === 'consent' ? (
        <InkCard seed="roulette-consent" attachment="tape" tilt={-0.6} shiver={false}>
          <SpeechTag icon="phone" redDot shiver={false}>
            Random video chat · 18+ only
          </SpeechTag>
          <h1 className={styles.title}>Quick video calls, covered first.</h1>
          <p className={styles.lead}>
            Meet someone live for a minute. Their video stays covered until you tap{' '}
            <strong>Uncover</strong>. Skip anytime, or report and block in one tap.
          </p>

          <div className={styles.stepsList}>
            <Chip label="1. Confirm 18+ & consent" interactive={false} />
            <Chip label="2. Allow camera & mic" interactive={false} />
            <Chip label="3. Uncover when ready" interactive={false} />
          </div>

          <div className={styles.safetyNote}>
            <span><Icon name="lock" size={14} color="var(--thread-line)" /> Not recorded.</span>
            <span><Icon name="shield" size={14} color="var(--thread-line)" /> Moderated.</span>
            <span>Camera turns off as soon as you leave.</span>
          </div>

          <div className={styles.consentList}>
            <label className={styles.checkRow}>
              <input
                type="checkbox"
                checked={is18}
                onChange={(e) => setIs18(e.target.checked)}
              />
              <span>I am 18 or older.</span>
            </label>
            <label className={styles.checkRow}>
              <input
                type="checkbox"
                checked={consented}
                onChange={(e) => setConsented(e.target.checked)}
              />
              <span>I consent to a live video call and will be respectful.</span>
            </label>
          </div>

          {camError ? (
            <div className={`${styles.permBox} ${styles.permError}`} role="alert">
              <strong>Camera permission needed</strong>
              <span>{camError}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.35rem' }}>
                <InkButton variant="secondary" size="sm" onClick={requestCameraAndStart}>
                  Try camera again
                </InkButton>
                <InkButton variant="ghost" size="sm" onClick={() => setStage('waiting')}>
                  Continue in mock mode
                </InkButton>
              </div>
            </div>
          ) : null}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <InkButton
              variant="primary"
              disabled={!ready || camStatus === 'asking'}
              onClick={requestCameraAndStart}
            >
              {camStatus === 'asking' ? 'Asking browser for camera…' : 'Allow camera & start'}
            </InkButton>
            <span className={styles.stamp}>
              {camStatus === 'granted' ? 'Camera ready' : 'Your browser will ask for permission'}
            </span>
          </div>
        </InkCard>
      ) : null}

      {stage === 'waiting' ? (
        <InkCard seed="roulette-wait" attachment="pin" tilt={0.8}>
          <span className={styles.stamp}>
            {camStatus === 'granted' ? 'Camera connected · finding someone…' : 'Mock preview · finding someone…'}
          </span>
          <h2 className={styles.title} style={{ fontSize: 'clamp(1.75rem, 4.4vw, 2.5rem)', marginBottom: '1rem' }}>
            Finding someone to talk to.
          </h2>
          <PixelScene
            scene="hallway"
            caption="Connecting you safely — hover a doll while you wait"
            stamp="Not recorded"
            tilt={-0.8}
          />
          <div style={{ marginTop: '1.25rem' }}>
            <InkButton variant="secondary" size="sm" onClick={handleLeaveToConsent}>
              Cancel
            </InkButton>
          </div>
        </InkCard>
      ) : null}

      {stage === 'call' && peer ? (
        <section aria-label="Active video roulette call">
          <div className={styles.stage}>
            <div className={styles.statusBar}>
              <span>{peer.nickname} · {peer.pronouns}</span>
              <span>
                {fmtTime(seconds)} · {camStatus === 'granted' ? 'Cam live' : 'Mock peer'} · Not recorded
              </span>
            </div>

            <div className={styles.videoArea}>
              <div className={styles.peerFrame}>
                <TornFrame
                  variant={peer.variant}
                  caption={`${peer.nickname} — ${peer.vibe}`}
                  stamp={`${peer.distance} (mock peer)`}
                  seed={peer.id}
                  tape={false}
                />
              </div>

              <div className={styles.selfPip}>
                {camStatus === 'granted' && camOn ? (
                  <>
                    <video
                      ref={videoElRef}
                      autoPlay
                      playsInline
                      muted
                      className={styles.selfVideo}
                    />
                    <span className={styles.selfBadge}>You</span>
                  </>
                ) : (
                  <span>
                    You<br />
                    {camStatus === 'granted' ? '(cam off)' : '(mock)'}
                  </span>
                )}
              </div>

              {!uncovered ? (
                <div className={styles.coverOverlay}>
                  <Icon name="eye-off" size={28} color="var(--thread-line)" />
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem' }}>
                    Video starts covered.
                  </div>
                  <p className={styles.stamp} style={{ maxWidth: '30ch' }}>
                    Hear their vibe first, then choose when to uncover the other side.
                  </p>
                  <InkButton variant="primary" size="sm" onClick={() => setUncovered(true)}>
                    Uncover video
                  </InkButton>
                </div>
              ) : null}
            </div>
          </div>

          <div className={styles.controls}>
            <div className={styles.mediaBtns}>
              <InkButton variant="primary" onClick={handleSkip}>
                Skip
              </InkButton>
              <InkButton variant="secondary" onClick={handleEndCall}>
                End call
              </InkButton>
              {camStatus === 'granted' ? (
                <>
                  <Chip label={micOn ? 'Mic on' : 'Muted'} selected={!micOn} onClick={toggleMic} />
                  <Chip label={camOn ? 'Cam on' : 'Cam off'} selected={!camOn} onClick={toggleCam} />
                </>
              ) : null}
              {uncovered ? (
                <InkButton variant="ghost" size="sm" onClick={() => setUncovered(false)}>
                  Cover again
                </InkButton>
              ) : null}
            </div>

            <div className={styles.safetyBtns}>
              <button type="button" className={styles.dangerBtn} onClick={handleReport}>
                <Icon name="flag" size={14} /> Report
              </button>
              <button type="button" className={styles.dangerBtn} onClick={handleBlock}>
                <Icon name="x" size={14} /> Block
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {stage === 'post' && peer ? (
        <InkCard seed="roulette-post" attachment="tape" tilt={-0.7} shiver={false}>
          <SpeechTag icon="note" shiver={false}>
            Call ended
          </SpeechTag>
          <h2 className={styles.title} style={{ fontSize: 'clamp(1.85rem, 4.5vw, 2.7rem)' }}>
            Keep talking to {peer.nickname}?
          </h2>
          <p className={styles.lead}>
            Tie a thread to move into Chats, or let it go and meet someone else.
          </p>

          {notice ? <div className={styles.banner}>{notice}</div> : null}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
            {!notice ? (
              <InkButton variant="primary" onClick={handleTieThread}>
                Tie a thread
              </InkButton>
            ) : null}
            <InkButton variant="secondary" onClick={handleLeaveToConsent}>
              Back to Roulette
            </InkButton>
            <InkButton variant="ghost" onClick={() => navigate('/chats')}>
              Open Chats
            </InkButton>
          </div>
        </InkCard>
      ) : null}
    </main>
  );
}
