import React, { useEffect, useRef, useState } from 'react';
import { FILM, VSL } from '../data/basicStart';
import { markVideoTouched } from '../utils/videoFocus';

/**
 * The film on /basic (owner, 25 Dec 2026: "same funnel same vsl on basic page", then "yes" to putting it live). Only the
 * cover picture loads with the page; the film starts with sound when the visitor taps Play. The page shows before its
 * code arrives, so until then Play is a plain link to the film: a tap in that first second still plays it.
 *
 * NOT the home film's counter (utils/vslWatch.js): that one feeds the call funnel's numbers and audiences. This one tells
 * our pixel only how far this film was really played: BasicFilmPlay, then BasicFilm25 / 50 / 75 / 100, once a visit each.
 *
 * Which film: the new one (VSL in src/data/basicStart.js) from the day it has a file, until then the first cut (FILM).
 * Same place, same player, same counting; the page puts its main button directly below.
 */
const MARKS = [25, 50, 75, 100];
const NOW = VSL.src720
  ? { ...FILM, src720: VSL.src720, src1080: VSL.src1080 || VSL.src720, poster: VSL.poster || FILM.poster, note: VSL.note }
  : FILM;

function countFilm(video) {
  const seen = new Set();
  const told = new Set();
  const tell = (name) => {
    if (told.has(name) || typeof window.fbq !== 'function') return;
    told.add(name);
    try { window.fbq('trackCustom', name, { content_name: 'Aumy Basic film' }); } catch (e) { /* the film goes on */ }
  };
  const onPlay = () => tell('BasicFilmPlay');
  const onTime = () => {
    if (video.paused || video.seeking || !video.duration) return;
    seen.add(Math.floor(video.currentTime));
    // 98% of the seconds = seen to the end (the same share as the home film).
    MARKS.forEach((m) => { if (seen.size >= (video.duration * (m === 100 ? 98 : m)) / 100) tell(`BasicFilm${m}`); });
  };
  video.addEventListener('play', onPlay);
  video.addEventListener('timeupdate', onTime);
  return () => { video.removeEventListener('play', onPlay); video.removeEventListener('timeupdate', onTime); };
}

const BasicFilm = () => {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  useEffect(() => countFilm(ref.current), []);

  const start = (e) => {
    e.preventDefault();
    const v = ref.current;
    if (!v) return;
    v.src = window.matchMedia && window.matchMedia('(min-width: 900px)').matches ? NOW.src1080 : NOW.src720;
    markVideoTouched(v);
    setStarted(true);
    v.muted = false;
    v.play().catch(() => {
      // A browser that blocks sound even after a tap: play muted; the controls offer sound.
      v.muted = true;
      v.play().catch(() => undefined);
    });
  };

  return (
    <figure className="bs-film">
      <div className="bs-stage">
        <video ref={ref} poster={NOW.poster} preload="none" playsInline controls={started} lang="en" aria-label={NOW.name} />
        {!started && (
          <a className="bs-play" href={NOW.src720} onClick={start} aria-label={`${NOW.play}: ${NOW.name}`}>
            <span className="bs-play-in">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              {NOW.play}
            </span>
          </a>
        )}
      </div>
      {NOW.note && <figcaption>{NOW.note}</figcaption>}
    </figure>
  );
};

export default BasicFilm;
