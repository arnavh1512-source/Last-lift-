import test from "node:test";
import assert from "node:assert/strict";
import { calendarEvent, countdown, getSchedule } from "../lib/schedule.ts";

const iso = "2032-02-29T12:00:00+05:30";
const start = Date.UTC(2032, 1, 29, 6, 30);

test("missing, impossible or ambiguous release times stay unconfirmed", () => {
  for (const value of ["", "2031-02-29T12:00Z", "2032-02-29T12:00", "2032-02-29T12:00+16:00"]) {
    assert.equal(getSchedule(value, start).state, "unconfirmed");
  }
});

test("explicit offsets resolve to one instant, with exact film boundaries", () => {
  for (const value of [iso, "2032-02-29T06:30Z", "2032-02-29T01:30-05:00"]) {
    assert.equal(getSchedule(value, start - 1).state, "upcoming");
    assert.equal(getSchedule(value, start - 1).seconds, 1);
    assert.equal(getSchedule(value, start).state, "live");
    assert.equal(getSchedule(value, start + 249999).state, "live");
    assert.equal(getSchedule(value, start + 250000).state, "released");
  }
  assert.equal(countdown(90061), "1d  01h  01m  01s");
});

test("calendar uses UTC, full runtime and a ten-minute alert", () => {
  const event = calendarEvent(start, start + 250000, "https://last-lift-orpin.vercel.app/", start - 300000);
  assert.match(event, /DTSTART:20320229T063000Z\r\nDTEND:20320229T063410Z/);
  assert.match(event, /TRIGGER:-PT10M/);
});

test("a confirmed platform countdown extends the event and calendar", () => {
  const schedule = getSchedule(iso, start + 250000, 120);
  assert.equal(schedule.state, "live");
  assert.equal(getSchedule(iso, start, 120).inLeadIn, true);
  assert.equal(getSchedule(iso, start + 120000, 120).inLeadIn, false);
  assert.equal(schedule.end, start + 370000);
  assert.equal(getSchedule(iso, start + 370000, 120).state, "released");
  assert.equal(getSchedule(iso, start, -1).state, "unconfirmed");
});
