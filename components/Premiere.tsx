"use client";

import { useEffect, useState } from "react";
import { release } from "@/content/release";
import { calendarEvent, countdown, getSchedule, premiere } from "../lib/schedule";

const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "long", month: "long", day: "numeric", year: "numeric",
  hour: "numeric", minute: "2-digit", timeZoneName: "short",
});

export default function Premiere({watchTrailer}: {watchTrailer: () => void}) {
  const [now, setNow] = useState<number | null>(null);
  const [hideTimer, setHideTimer] = useState(false);
  const [notice, setNotice] = useState("");
  const schedule = getSchedule(premiere.startsAt, now ?? 0, premiere.leadInSeconds);
  const state = schedule.state;
  const watch = /^https:\/\//i.test(premiere.url) ? premiere.url : "";

  useEffect(() => {
    if (state === "unconfirmed" || state === "released") return;
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [state]);

  function link() {
    return watch || new URL("/#premiere", window.location.origin).href;
  }

  async function share() {
    const url = link();
    setNotice("");
    if (navigator.share) {
      try {
        await navigator.share({ title: "Last Lift", url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied.");
    } catch {
      setNotice(`Copy this link to share Last Lift — ${url}`);
    }
  }

  function remind() {
    if (schedule.state !== "upcoming") return;
    const data = calendarEvent(schedule.start, schedule.end, link(), Date.now());
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(new Blob([data], { type: "text/calendar;charset=utf-8" }));
    anchor.download = "last-lift-premiere.ics";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
    setNotice("Open the calendar file to add a reminder 10 minutes before the premiere.");
  }

  return (
    <section id="premiere" aria-labelledby="premiere-title">
      <div className="valley">
        <img loading="lazy" src="/media/ride/valley.webp" width="1920" height="819" alt="" />
      </div>
      <div className="arrival">
        <small>{release.descent.valley} m · Valley station</small>
        <h2 id="premiere-title" aria-live="polite">
          {now !== null && schedule.state === "live" ? (schedule.inLeadIn ? "Premiere live" : "Now playing") :
            now !== null && state === "released" ? "Film released" : "Premiere"}
        </h2>
        {schedule.state === "unconfirmed" ? (
          <p>Date and time to be announced.</p>
        ) : now === null ? (
          <p>Checking the premiere time…</p>
        ) : (
          <>
            <p>
              {state === "released" ? "Premiered " : ""}
              <time dateTime={premiere.startsAt}>
                {dateFormat.format(schedule.start)}
              </time>
            </p>
            {state === "upcoming" && <>
              {!hideTimer && <p className="countdown" role="timer">{countdown(schedule.seconds)}</p>}
              <button className="timer-toggle" onClick={() => setHideTimer(v => !v)}>
                {hideTimer ? "Show" : "Hide"} countdown
              </button>
            </>}
          </>
        )}
        <div className="actions">
          {watch && <a className="primary" href={watch}>{state === "released" ? "Watch film" : state === "live" ? "Watch now" : "Visit premiere"}</a>}
          {now !== null && state === "upcoming" && (
            <button className={watch ? "secondary" : "primary"} onClick={remind}>Add to calendar</button>
          )}
          {state === "unconfirmed" && <button className="primary" onClick={watchTrailer} aria-haspopup="dialog" aria-description={release.trailer.youtubeId ? undefined : `Sample trailer · ${release.trailer.duration}`}>Watch trailer</button>}
          <button className="secondary" onClick={share}>Share Last Lift</button>
        </div>
        <p role="status">{notice}</p>
      </div>
    </section>
  );
}
