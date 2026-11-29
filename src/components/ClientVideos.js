import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CLIENT_VIDEOS as C, visibleClientVideos } from '../data/homeOneProduct';
import { markVideoTouched } from '../utils/videoFocus';
import YouTubeFacade from './YouTubeFacade';

/**
 * "See what our clients say about us" (owner 2026-11-29): the section directly under the home hero. Every client
 * film in one list (src/data/homeOneProduct.js CLIENT_VIDEOS), mirrored in scripts/prerender.js.
 *
 * Nothing but posters loads with the page. A film of ours (`versions`) is a <video preload="none"> that starts only
 * on tap, with sound (a tap is a user gesture); several versions get an English | हिंदी switch under the film (so films stay level), and switching swaps
 * the poster and source back to the Play button, never starting the other film by itself. A YouTube film
 * (`youtubeId`) is a click-to-play facade (src/components/YouTubeFacade.js).
 */
const OwnFilm = ({ item }) => {
  const ref = useRef(null);
  const [langKey, setLangKey] = useState(item.versions[0].key);
  const [started, setStarted] = useState(false);
  const version = item.versions.find((v) => v.key === langKey) || item.versions[0];
  const label = `${item.name}, ${item.clinic}${item.versions.length > 1 ? ` (${version.label})` : ''}`;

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
    <>
      <div className={`op-film-stage cv-stage${item.vertical ? '' : ' cv-stage--wide'}`}>
        {/* key: a fresh <video> per language, so the old film is dropped and the new one stays unloaded. */}
        <video
          key={version.key}
          ref={ref}
          src={version.src}
          poster={version.poster}
          preload="none"
          playsInline
          controls={started}
          lang={version.lang}
          aria-label={`Video: ${label}`}
        />
        {!started && (
          <button type="button" className="op-film-start" onClick={start} aria-label={`Play the video: ${label}`}>
            <span className="op-film-start-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </span>
            <span className="op-film-start-label">{C.playLabel}</span>
          </button>
        )}
      </div>
      {item.versions.length > 1 && (
        <div className="op-film-switch cv-switch" role="group" aria-label={`${C.switchLabel}: ${item.name}`}>
          {item.versions.map((v) => (
            <button
              key={v.key}
              type="button"
              lang={v.lang}
              className={`op-film-lang${v.key === langKey ? ' is-on' : ''}`}
              aria-pressed={v.key === langKey}
              onClick={() => pick(v.key)}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
};

const ClientVideos = ({ vslLive }) => {
  const items = visibleClientVideos(vslLive);
  if (!items.length) return null;

  return (
    <section className="ch-section ch-tint op-film cv" id={C.id} aria-labelledby="cv-title">
      <div className="ch-container">
        <div className="cv-head">
          <span className="ch-eyebrow">{C.eyebrow}</span>
          <h2 id="cv-title" className="ch-h2">{C.title}</h2>
        </div>

        <ul className={`cv-grid cv-grid--${Math.min(items.length, 4)}`}>
          {items.map((t) => (
            <li key={t.key} id={t.anchorId} className="cv-card">
              {t.youtubeId ? (
                <YouTubeFacade
                  id={t.youtubeId}
                  title={`${t.name}, ${t.clinic}`}
                  playLabel={C.playLabel}
                  vertical={t.vertical}
                  className="op-film-stage cv-stage"
                />
              ) : (
                <OwnFilm item={t} />
              )}
              <div className="cv-caption">
                <p className="op-film-who">{t.name} · {t.clinic}, {t.city}</p>
                {t.quote && <blockquote className="cv-quote">“{t.quote}”</blockquote>}
                {t.line && <p className="cv-line">{t.line}</p>}
              </div>
            </li>
          ))}
        </ul>

        <div className="cv-cta">
          <Link to={C.cta.to} className="ch-btn ch-btn-primary">{C.cta.label}</Link>
        </div>
      </div>
    </section>
  );
};

export default ClientVideos;
