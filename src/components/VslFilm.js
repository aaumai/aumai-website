import React, { useEffect, useRef, useState } from 'react';
import { vslFilmFor } from '../data/homeOneProduct';
import { useBookingConfig } from '../utils/bookingConfig';
import { markVideoTouched } from '../utils/videoFocus';
import { trackVsl } from '../utils/vslWatch';
import { formGatePasses, formGatePassedInTab, rememberFormGatePass, watchMeter } from '../utils/vslFormGate';

/**
 * The Aumy sales video (VSL, 11:41: the Remotion film since 2026-12-02) in the home hero (owner 2026-12-01).
 *
 * A Hinglish | English switch above one 16:9 player; Hinglish is the default and the choice lives only in this
 * component's state. Like every film on the site, only the poster loads with the page (`preload="none"`, no
 * autoplay); the video starts with sound only when the visitor taps Play (a tap is a user gesture). Narrow screens
 * (under 900px) get the 720p file, wider ones the 1080p file, decided when the component mounts. Switching language
 * stops the playing video and goes back to the Play button; it never starts the other one by itself.
 * Files: src/data/homeOneProduct.js (VSL_FILM), served by CloudFront from S3 aumai-marketing-media/vsl/ (not in git or the build).
 * How much is watched goes to Aumy Business Manager for the owner's daily summary (src/utils/vslWatch.js; no cookies).
 *
 * film: any film of the same shape (default the VSL). Since 2026-12-01 the client montage (CLIENT_MONTAGE_FILM) uses
 * it too: one version, so no language switch. Watch beacons only for the VSL (the tracker counts up to 11:54 seconds).
 *
 * BM's "Charge ₹999 to book a call" switch (src/utils/bookingConfig.js). Since 2026-12-02 (owner: "it's ok if 999 is not
 * mentioned in the video, we will have it mentioned on screen") both states play the same Remotion film (11:41); on →
 * VSL_FILM adds its feeNote under the player, off → VSL_FILM_NOFEE, no note. The first render uses what the build saw
 * (the prerender rendered the same state); if BM's live answer differs, it changes only while the video has not been
 * started (a playing video is never swapped).
 */
const pickSize = () => (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(min-width: 900px)').matches ? 'src1080' : 'src720');

const VslFilm = ({ film }) => {
  const track = !film; // the VSL
  const { deposit_required: depositLive } = useBookingConfig();
  const [withFee, setWithFee] = useState(depositLive);
  const F = film || vslFilmFor(withFee);
  const cut = film ? 'film' : (withFee ? 'fee' : 'nofee');
  const several = F.versions.length > 1;
  const ref = useRef(null);
  const [size] = useState(pickSize);
  const [langKey, setLangKey] = useState(F.versions[0].key);
  const [started, setStarted] = useState(false);
  const version = F.versions.find((v) => v.key === langKey) || F.versions[0];

  // BM's live answer, applied only while nothing is playing.
  useEffect(() => { if (!started) setWithFee(depositLive); }, [depositLive, started]);

  // A fresh tracker per cut and language (the <video> is keyed by both); it only counts, never plays or pauses anything.
  useEffect(() => (track ? trackVsl(ref.current, version.key) : undefined), [track, version.key, cut]);

  // The 30% rule (owner, 28 Dec 2026): the share of the film really played, kept for this tab; the hero's booking button
  // waits for it (VslGatedCta.js). Listeners only: the player is never changed. Real length: video.duration.
  useEffect(() => {
    if (!track || !ref.current) return undefined;
    let passed = formGatePassedInTab();
    return watchMeter(ref.current, (share) => {
      try {
        if (passed || !formGatePasses(share)) return;
        passed = true;
        rememberFormGatePass();
      } catch (e) { /* never break the player */ }
    });
  }, [track, version.key, cut]);

  const pick = (key) => {
    if (key === langKey) return;
    const v = ref.current;
    if (v && !v.paused) v.pause();
    setStarted(false);
    setLangKey(key);
  };

  const start = () => {
    const v = ref.current;
    if (!v) return;
    markVideoTouched(v);
    setStarted(true);
    v.muted = false;
    v.play().catch(() => {
      // A browser that blocks sound even after a tap: play muted; the native controls offer sound.
      v.muted = true;
      v.play().catch(() => undefined);
    });
  };

  return (
    <figure className="vsl" id={F.id}>
      {several && (<div className="vsl-switch" role="group" aria-label={F.switchLabel}>
        {F.versions.map((v) => (
          <button
            key={v.key}
            type="button"
            lang={v.lang}
            className={`vsl-lang${v.key === langKey ? ' is-on' : ''}`}
            aria-pressed={v.key === langKey}
            onClick={() => pick(v.key)}
          >
            {v.label}
          </button>
        ))}
      </div>)}
      <div className="vsl-stage">
        {/* key: a fresh <video> per cut and language, so the old file is dropped and the new one stays unloaded. */}
        <video
          key={`${cut}-${version.key}`}
          ref={ref}
          src={version[size]}
          poster={version.poster || F.poster}
          preload="none"
          playsInline
          controls={started}
          lang={version.lang}
          aria-label={several ? `${F.name} (video, ${version.label})` : `${F.name} (video)`}
        />
        {!started && (
          <button type="button" className="vsl-start" onClick={start} aria-label={several ? `Play the video: ${F.name} (${version.label})` : `Play the video: ${F.name}`}>
            <span className="vsl-start-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </span>
            <span className="vsl-start-label">{F.playLabel}</span>
          </button>
        )}
      </div>
      {F.feeNote && <figcaption className="vsl-fee-note">{F.feeNote}</figcaption>}
    </figure>
  );
};

export default VslFilm;
