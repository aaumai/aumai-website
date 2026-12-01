import React, { useEffect, useRef, useState } from 'react';
import { VSL_FILM } from '../data/homeOneProduct';
import { markVideoTouched } from '../utils/videoFocus';
import { trackVsl } from '../utils/vslWatch';

/**
 * The Aumy sales video (VSL, 11:54) in the home hero (owner 2026-12-01).
 *
 * A Hinglish | English switch above one 16:9 player; Hinglish is the default and the choice lives only in this
 * component's state. Like every film on the site, only the poster loads with the page (`preload="none"`, no
 * autoplay); the video starts with sound only when the visitor taps Play (a tap is a user gesture). Narrow screens
 * (under 900px) get the 720p file, wider ones the 1080p file, decided when the component mounts. Switching language
 * stops the playing video and goes back to the Play button; it never starts the other one by itself.
 * Files: src/data/homeOneProduct.js (VSL_FILM), served by CloudFront from S3 aumai-marketing-media/vsl/ (not in git or the build).
 * How much is watched goes to Aumy Business Manager for the owner's daily summary (src/utils/vslWatch.js; no cookies).
 */
const pickSize = () => (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(min-width: 900px)').matches ? 'src1080' : 'src720');

const VslFilm = () => {
  const F = VSL_FILM;
  const ref = useRef(null);
  const [size] = useState(pickSize);
  const [langKey, setLangKey] = useState(F.versions[0].key);
  const [started, setStarted] = useState(false);
  const version = F.versions.find((v) => v.key === langKey) || F.versions[0];

  // A fresh tracker per language (the <video> is keyed by it); it only counts, never plays or pauses anything.
  useEffect(() => trackVsl(ref.current, version.key), [version.key]);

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
      <div className="vsl-switch" role="group" aria-label={F.switchLabel}>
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
      </div>
      <div className="vsl-stage">
        {/* key: a fresh <video> per language, so the old file is dropped and the new one stays unloaded. */}
        <video
          key={version.key}
          ref={ref}
          src={version[size]}
          poster={F.poster}
          preload="none"
          playsInline
          controls={started}
          lang={version.lang}
          aria-label={`${F.name} (video, ${version.label})`}
        />
        {!started && (
          <button type="button" className="vsl-start" onClick={start} aria-label={`Play the video: ${F.name} (${version.label})`}>
            <span className="vsl-start-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </span>
            <span className="vsl-start-label">{F.playLabel}</span>
          </button>
        )}
      </div>
    </figure>
  );
};

export default VslFilm;
