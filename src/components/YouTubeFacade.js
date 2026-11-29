import React, { useState } from 'react';
import { withYouTubeJsApi } from '../utils/videoFocus';
import './YouTubeFacade.css';

/**
 * A YouTube film that costs nothing until the visitor asks for it (owner 2026-11-29, VSL hero + client films).
 *
 * Before the tap: one poster image and a Play button. No YouTube script, no iframe, no cookie. After the tap: the
 * youtube-nocookie.com player (privacy-enhanced, no tracking cookie) with autoplay, since a tap is a user gesture.
 * enablejsapi=1 (withYouTubeJsApi) lets the page-wide manager (src/utils/videoFocus.js) pause it when it scrolls
 * away or another video starts.
 *
 * Poster: `poster` (a file of ours) if given; else YouTube's. Landscape films try the sharp maxresdefault first and
 * fall back to hqdefault (always exists) if YouTube has none. Upright films (Shorts) use hqdefault: its pillar-boxed
 * frame, cropped with object-fit: cover in a 9:16 box, shows exactly the picture.
 */
const YouTubeFacade = ({ id, title, playLabel = 'Watch', poster = '', vertical = false, eager = false, className = '' }) => {
  const [playing, setPlaying] = useState(false);
  const ytThumb = (name) => `https://i.ytimg.com/vi/${id}/${name}.jpg`;
  const [thumb, setThumb] = useState(poster || ytThumb(vertical ? 'hqdefault' : 'maxresdefault'));

  if (!id) return null;

  const onThumbError = () => {
    const fallback = ytThumb('hqdefault');
    if (thumb !== fallback) setThumb(fallback);
  };

  return (
    <div className={`ytf${vertical ? ' ytf--vertical' : ''}${className ? ` ${className}` : ''}`}>
      {playing ? (
        <iframe
          className="ytf-frame"
          src={withYouTubeJsApi(`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`)}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button type="button" className="ytf-start" onClick={() => setPlaying(true)} aria-label={`Play the video: ${title}`}>
          <img
            className="ytf-poster"
            src={thumb}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={onThumbError}
          />
          <span className="ytf-play" aria-hidden="true">
            <span className="ytf-play-icon">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            </span>
            <span className="ytf-play-label">{playLabel}</span>
          </span>
        </button>
      )}
    </div>
  );
};

export default YouTubeFacade;
