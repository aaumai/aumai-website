import React, { useEffect, useRef, useState } from 'react';
import { FILM, VSL } from '../data/basicStart';
import { BASIC_FILM_OPTIN } from '../data/basicSwitches';
import { WATCH_KEY, filmRef, linkRef, remembered, sendOptIn, tellOptIn } from '../lib/basicFilmOptin';
import { markVideoTouched } from '../utils/videoFocus';
import { trackVsl } from '../utils/vslWatch';
import BasicFilmOptin from './BasicFilmOptin';

/**
 * The film on /basic (owner, 25 Dec 2026: "same funnel same vsl on basic page", then "yes" to putting it live). Only the
 * cover picture loads with the page; the film starts with sound when the visitor taps Play. The page shows before its
 * code arrives, so until then Play is a plain link to the film: a tap in that first second still plays it.
 *
 * The form before the film is OFF since the evening of 27 Dec 2026 (BASIC_FILM_OPTIN in src/data/basicSwitches.js): everybody
 * gets the Play button. What follows is how it works when it is on.
 * From 27 Dec 2026 a short form stood before the film (owner: "so that we know who is opting in and then send them to
 * vsl to watch"; BasicFilmOptin.js). The film starts in the tap on its button and never waits for our server. Somebody who
 * opted in before in this browser, or who comes from the link in our WhatsApp message (?r=), gets the Play button as before.
 * The first drawing always has the form: it must be the page the build wrote. src/lib/basicFilmGate.js hides it for those
 * people before anything is painted.
 *
 * Two counts of what was really played. Our pixel hears how far, and nothing about who: BasicFilmPlay, then BasicFilm25 /
 * 50 / 75 / 100, once a visit each. Business Manager gets the seconds under the person's reference (utils/vslWatch.js with
 * page 'basic'), apart from the home film's numbers and audiences.
 *
 * Which film: the page says it (`film`: VSL or VSL_FREE in src/data/basicStart.js), with its offer. One that has started plays
 * on. Same place, same player, same counting; the page puts its main button directly below.
 */
const MARKS = [25, 50, 75, 100];
const cut = (v) => (v.src720
  ? { ...FILM, src720: v.src720, src1080: v.src1080 || v.src720, poster: v.poster || FILM.poster, note: v.note, minutes: v.minutes }
  : FILM);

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
const BASIC = { page: 'basic', key: WATCH_KEY, ref: filmRef };

const BasicFilm = ({ film = VSL, optin = BASIC_FILM_OPTIN }) => {
  const NOW = cut(film);
  const ref = useRef(null);
  const [asking, setAsking] = useState(optin);
  const [started, setStarted] = useState(false);
  useEffect(() => countFilm(ref.current), []);
  useEffect(() => trackVsl(ref.current, 'english', BASIC), []);
  useEffect(() => { if (linkRef() || remembered() || document.documentElement.classList.contains('bs-seen')) setAsking(false); }, []);
  // The form is gone and the film plays in its place: on a phone it is shorter than the form was, so bring it into view.
  useEffect(() => {
    if (!started) return;
    const v = ref.current;
    v.focus({ preventScroll: true });
    if (v.scrollIntoView) v.scrollIntoView({ block: 'nearest' });
  }, [started]);

  const start = () => {
    const v = ref.current;
    if (!v) return;
    v.src = window.matchMedia && window.matchMedia('(min-width: 900px)').matches ? NOW.src1080 : NOW.src720;
    markVideoTouched(v);
    setStarted(true);
    setAsking(false);
    v.muted = false;
    v.play().catch(() => {
      // A browser that blocks sound even after a tap: play muted; the controls offer sound.
      v.muted = true;
      v.play().catch(() => undefined);
    });
  };
  // Inside the tap: the film first, the rest beside it.
  const watch = (who) => { start(); tellOptIn(); sendOptIn(who); };

  return (
    <figure className="bs-film">
      <div className={`bs-stage${asking ? ' bs-ask' : ''}`}>
        <video ref={ref} poster={NOW.poster} preload="none" playsInline controls={started} tabIndex={started ? 0 : undefined} lang="en" aria-label={NOW.name} />
        {!started && (
          <a className="bs-play" href={NOW.src720} onClick={(e) => { e.preventDefault(); start(); }} aria-label={`${NOW.play}: ${NOW.name}`}>
            <span className="bs-play-in">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              {NOW.play}
            </span>
          </a>
        )}
        {asking && <BasicFilmOptin onWatch={watch} minutes={NOW.minutes} />}
      </div>
      {NOW.note && <figcaption>{NOW.note}</figcaption>}
    </figure>
  );
};

export default BasicFilm;
