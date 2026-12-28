// Run: CI=true npx react-scripts test --watchAll=false src/utils/vslFormGate.test.js
// The 30% rule for the home hero's booking button (owner, 28 Dec 2026): unique whole seconds really played at normal speed,
// over the film's real length; a seek or a jump counts nothing.
import { FORM_GATE_SHARE, formGatePasses, formGatePassedInTab, onFormGatePass, rememberFormGatePass, watchMeter, watchShare } from './vslFormGate';

/** A <video> with the fields the meter reads; the test drives its events by hand. */
class FakeVideo extends EventTarget {
  constructor() {
    super();
    this.currentTime = 0;
    this.paused = true;
    this.seeking = false;
    this.playbackRate = 1;
    this.duration = NaN;
  }
  /** Move the playhead and fire timeupdate, as a browser does while playing. */
  at(t) { this.currentTime = t; this.dispatchEvent(new Event('timeupdate')); }
}

const FILM_S = 932.4; // the English VSL's length; the real one is read from the element
const countOf = (share) => Math.round(share * FILM_S);
const lastOf = (a) => a[a.length - 1];

function playingFilm() {
  const v = new FakeVideo();
  v.duration = FILM_S;
  const shares = [];
  const stop = watchMeter(v, (s) => shares.push(s));
  v.paused = false;
  v.dispatchEvent(new Event('play'));
  return { v, shares, stop };
}

describe('the 30% rule', () => {
  test('the rule is 30%, inclusive', () => {
    expect(FORM_GATE_SHARE).toBe(0.3);
    expect(formGatePasses(0.3)).toBe(true);
    expect(formGatePasses(0.2999)).toBe(false);
    expect(formGatePasses(0)).toBe(false);
  });

  test('the share is unique seconds over the real length, capped at 1, and 0 while the length is unknown', () => {
    expect(watchShare(280, 932.4)).toBe(280 / 932.4);
    expect(watchShare(2000, 932.4)).toBe(1);
    expect(watchShare(100, NaN)).toBe(0);
    expect(watchShare(100, 0)).toBe(0);
    expect(watchShare(100, Infinity)).toBe(0);
    expect(watchShare(0, 932.4)).toBe(0);
  });

  test('279 unique seconds of a 932.4 s film do not pass; 280 do', () => {
    expect(formGatePasses(watchShare(279, FILM_S))).toBe(false);
    expect(formGatePasses(watchShare(280, FILM_S))).toBe(true);
  });

  test('normal playback counts each whole second once: 0 to 100 s in quarter steps is 101 seconds', () => {
    const { v, shares, stop } = playingFilm();
    for (let t = 0.25; t <= 100 + 1e-9; t += 0.25) v.at(t);
    expect(lastOf(shares)).toBe(101 / FILM_S);
    stop();
  });

  test('a seek adds nothing, and neither does a jump of more than 3 s between readings', () => {
    const { v, shares, stop } = playingFilm();
    for (let t = 0.25; t <= 5 + 1e-9; t += 0.25) v.at(t);
    const before = countOf(lastOf(shares));
    expect(before).toBe(6); // seconds 0..5
    v.seeking = true; v.dispatchEvent(new Event('seeking')); v.currentTime = 400; v.dispatchEvent(new Event('timeupdate'));
    v.seeking = false; v.dispatchEvent(new Event('seeked'));
    expect(countOf(lastOf(shares))).toBe(before);
    v.at(400.25);
    expect(countOf(lastOf(shares))).toBe(before + 1);
    v.at(500); // a stall or a background tab: the jump itself counts nothing
    expect(countOf(lastOf(shares))).toBe(before + 1);
    stop();
  });

  test('a faster play counts nothing, and a paused film counts nothing', () => {
    const { v, shares, stop } = playingFilm();
    v.playbackRate = 2;
    for (let t = 0.25; t <= 20 + 1e-9; t += 0.25) v.at(t);
    expect(shares.length).toBe(0);
    v.playbackRate = 1;
    v.paused = true;
    v.at(21);
    expect(shares.length).toBe(0);
    stop();
  });

  test('after the stop function nothing is counted', () => {
    const { v, shares, stop } = playingFilm();
    stop();
    for (let t = 0.25; t <= 5 + 1e-9; t += 0.25) v.at(t);
    expect(shares.length).toBe(0);
  });

  test('the pass is kept for the tab and tells the listeners once it is given', () => {
    expect(formGatePassedInTab()).toBe(false);
    let heard = 0;
    const stopListening = onFormGatePass(() => { heard += 1; });
    rememberFormGatePass();
    expect(formGatePassedInTab()).toBe(true);
    expect(heard).toBe(1);
    stopListening();
    rememberFormGatePass();
    expect(heard).toBe(1);
    window.sessionStorage.removeItem('aumy_vsl_form_pass');
    expect(formGatePassedInTab()).toBe(false);
  });
});
