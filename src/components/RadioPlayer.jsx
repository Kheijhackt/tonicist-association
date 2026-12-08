// RadioPlayer.jsx
import "../styles/RadioPlayer.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { RADIO_STATION, resolveStreamUrl } from "../utils/radioStations";

/**
 * Background music for the whole site, with one control.
 *
 * Pressing play is the only way to stop it, and that button exists on the home
 * page alone. Clicking a navigation tab starts the music — that click is also
 * the user gesture browsers demand before unmuted audio may play — but it does
 * so once per visit and no more: pressing stop means "do not play while I use
 * this site", so nothing automatic starts it again until the button is pressed.
 *
 * So: open the site in silence, leave home and it begins, come back and press
 * the button to end it for good.
 *
 * No station list, no volume slider, no track title: a browser cannot read
 * metadata out of a live stream, so the piece being played is unknowable here.
 */

const VOLUME = 0.3;
/** A dead stream can hang without firing `error`; this is the bail-out window. */
const CONNECT_TIMEOUT_MS = 15000;

const LABELS = {
  off: "Play background music",
  loading: "Connecting to background music",
  live: "Stop background music",
  unavailable: "Background music is unreachable, press to try again",
};

export default function RadioPlayer() {
  const { pathname } = useLocation();
  const audioRef = useRef(null);
  const timer = useRef(null);
  const stream = useRef(RADIO_STATION.stream);
  /** True while the visitor wants sound; suppresses our own teardown errors. */
  const wanted = useRef(false);
  /** The nav-tab start is a one-time poke, spent by the first tab clicked. */
  const armed = useRef(true);
  const [status, setStatus] = useState("off");

  // Every handler below touches only refs and setStatus, so all of them stay
  // stable and the document listener can be attached exactly once.
  const release = useCallback(() => {
    clearTimeout(timer.current);
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    // Without dropping the source, icecast keeps the socket and its buffer.
    audio.removeAttribute("src");
    audio.load();
  }, []);

  const giveUp = useCallback(() => {
    if (!wanted.current) return;
    wanted.current = false;
    release();
    setStatus("unavailable");
  }, [release]);

  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || wanted.current) return;

    wanted.current = true;
    setStatus("loading");
    audio.src = stream.current;
    audio.volume = VOLUME;
    clearTimeout(timer.current);
    timer.current = setTimeout(giveUp, CONNECT_TIMEOUT_MS);
    audio.play().catch(giveUp);
  }, [giveUp]);

  const stop = useCallback(() => {
    wanted.current = false;
    // Pressing stop is a decision, not a pause: no navigation may override it.
    armed.current = false;
    release();
    setStatus("off");
  }, [release]);

  const settle = useCallback(() => {
    if (!wanted.current) return;
    clearTimeout(timer.current);
    setStatus("live");
  }, []);

  // Pick up a changed upstream URL once, without delaying the first press.
  useEffect(() => {
    const controller = new AbortController();
    resolveStreamUrl({ signal: controller.signal }).then((url) => {
      stream.current = url;
    });
    return () => controller.abort();
  }, []);

  // Navigation tabs double as "start the music", and their click is the gesture
  // the autoplay policy needs. Capture phase, so React Router's own handler
  // cannot swallow it first. Spent on the first tab clicked: it is a startup
  // poke, not a refusal to let the visitor stay in silence.
  useEffect(() => {
    const onNavClick = (event) => {
      const target = event.target;
      if (typeof target?.closest !== "function") return;
      if (!target.closest(".navbar a")) return;
      if (!armed.current) return;
      armed.current = false;
      start();
    };
    document.addEventListener("click", onNavClick, true);
    return () => document.removeEventListener("click", onNavClick, true);
  }, [start]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      if (audioRef.current) audioRef.current.pause();
    },
    [],
  );

  return (
    <>
      {/* Outside the button: a media element inside one is a validator
          complaint waiting to happen. */}
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={settle}
        onCanPlay={settle}
        onError={giveUp}
      />
      {pathname === "/" && (
        <button
          type="button"
          className={`radio-button radio-button--${status}`}
          onClick={() => (wanted.current ? stop() : start())}
          aria-pressed={status === "live"}
          aria-label={LABELS[status]}
          title={LABELS[status]}
        >
          <span aria-hidden="true">
            {status === "live" || status === "loading" ? "❚❚" : "▶"}
          </span>
        </button>
      )}
    </>
  );
}
