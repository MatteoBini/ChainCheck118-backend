import assert from "node:assert/strict";
import { test } from "node:test";

import { startOfDayInZone } from "../../src/common/utils/timezone.js";

const at = (iso: string) => startOfDayInZone(new Date(iso), "Europe/Rome").toISOString();

test("ora solare: 00:30 italiane appartengono già al nuovo giorno", () => {
  // 2026-01-14T23:30Z = 15/01 00:30 a Roma (UTC+1)
  assert.equal(at("2026-01-14T23:30:00Z"), "2026-01-14T23:00:00.000Z");
});

test("ora legale: 01:30 italiane appartengono già al nuovo giorno", () => {
  // 2026-07-14T23:30Z = 15/07 01:30 a Roma (UTC+2)
  assert.equal(at("2026-07-14T23:30:00Z"), "2026-07-14T22:00:00.000Z");
});

test("fine giornata italiana resta sul giorno corrente", () => {
  // 2026-07-15T21:59Z = 15/07 23:59 a Roma
  assert.equal(at("2026-07-15T21:59:00Z"), "2026-07-14T22:00:00.000Z");
});

test("giorni di cambio ora: mezzanotte con l'offset del giorno stesso", () => {
  // 29/03/2026 (passaggio a ora legale alle 02:00): mezzanotte è ancora UTC+1
  assert.equal(at("2026-03-29T12:00:00Z"), "2026-03-28T23:00:00.000Z");
  // 25/10/2026 (ritorno a ora solare alle 03:00): mezzanotte è ancora UTC+2
  assert.equal(at("2026-10-25T12:00:00Z"), "2026-10-24T22:00:00.000Z");
});
