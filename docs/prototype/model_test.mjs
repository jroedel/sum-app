// The mock-ups' rules, in Node: `make test-js`.
import { test } from "node:test";
import assert from "node:assert/strict";

import { DEFAULT_ROLE, MAX_SENDS, MOCK_CODE, ROLES, askToJoin, clashes, clashesWith, clock, findSongs, firstDues, fold, outcome, overlaps, isMember, looksLikeEmail, memberNow, memory, requestFor, roleFrom, schedule, sendCode, showPhone, shownFor, span, standing, tryCode, usPhone, withRole, years } from "./model.js";

test("the role comes from ?as=, then memory, then the default", () => {
  assert.equal(roleFrom("?as=secretary", "mentor"), "secretary");
  assert.equal(roleFrom("", "mentor"), "mentor");
  assert.equal(roleFrom("", undefined), DEFAULT_ROLE);
  assert.equal(roleFrom("?as=admin", "nobody"), DEFAULT_ROLE, "an unknown role is ignored, not trusted");
  assert.equal(roleFrom("?g=lg38&as=pending", undefined), "pending");
});

test("the five roles doc 14 asks for", () => {
  assert.deepEqual(
    ROLES.map((r) => r.id),
    ["newcomer", "pending", "member", "mentor", "secretary"],
  );
});

test("data-for lists who sees an element", () => {
  assert.ok(shownFor("member secretary", "member"));
  assert.ok(!shownFor("member secretary", "newcomer"));
  assert.ok(shownFor("", "newcomer"), "no list is everyone");
  assert.ok(shownFor("all", "mentor"));
  assert.ok(!shownFor("newcomer-ish", "newcomer"), "a role is matched whole");
});

test("members see what members see; a newcomer and an alum mentor do not", () => {
  assert.ok(isMember("member"));
  assert.ok(isMember("secretary"));
  assert.ok(!isMember("newcomer"));
  assert.ok(!isMember("pending"));
  assert.ok(!isMember("mentor"));
});

test("a link to another mock-up page carries the role", () => {
  assert.equal(withRole("groups.html", "mentor"), "groups.html?as=mentor");
  assert.equal(withRole("./", "member"), "./?as=member");
  assert.equal(withRole("group.html?g=lg38", "pending"), "group.html?g=lg38&as=pending");
  assert.equal(withRole("group.html?as=member#members", "secretary"), "group.html?as=secretary#members");
});

test("a link elsewhere is left alone", () => {
  for (const href of ["https://sumatx.us/", "mailto:x@example.org", "#top", "//example.org/a.html", "icons.svg#house", "tokens.css"]) {
    assert.equal(withRole(href, "member"), href);
  }
});

test("bookings overlap in the same space, on the same day, at overlapping times", () => {
  const meeting = { space: "dining", day: "2026-11-24", start: "16:30", end: "17:30" };

  assert.ok(overlaps(meeting, { space: "dining", day: "2026-11-24", start: "17:00", end: "18:00" }));
  assert.ok(overlaps(meeting, { space: "dining", day: "2026-11-24", start: "15:00", end: "21:00" }), "one inside the other");
  assert.ok(!overlaps(meeting, { space: "dining", day: "2026-11-24", start: "17:30", end: "18:30" }), "touching ends are a hand-over");
  assert.ok(!overlaps(meeting, { space: "study", day: "2026-11-24", start: "16:30", end: "17:30" }), "another space");
  assert.ok(!overlaps(meeting, { space: "dining", day: "2026-11-25", start: "16:30", end: "17:30" }), "another day");
});

test("only a booking that claims the space makes a double booking (doc 05)", () => {
  const at = (kind, start, end) => ({ kind, space: "study", day: "d", start, end });
  assert.ok(!clashes(at("study", "15:00", "18:00"), at("here", "16:00", "17:00")), "studying and being there share");
  assert.ok(!clashes(at("study", "15:00", "18:00"), at("study", "16:00", "17:00")), "two men studying share");
  assert.ok(clashes(at("study", "15:00", "18:00"), at("meeting", "16:00", "17:00")), "a meeting claims the room");
  assert.ok(clashes(at("meeting", "15:00", "18:00"), at("group", "16:00", "17:00")));
});

test("who is displaced: a group over a meeting over study; two meetings are level", () => {
  const at = (kind, start, end) => ({ kind, space: "study", day: "d", start, end });
  assert.equal(outcome(at("meeting", "16:00", "17:00"), at("study", "15:00", "18:00")), "displaces");
  assert.equal(outcome(at("study", "16:00", "17:00"), at("group", "15:00", "18:00")), "is-displaced");
  assert.equal(outcome(at("meeting", "16:00", "17:00"), at("group", "15:00", "18:00")), "is-displaced");
  assert.equal(outcome(at("meeting", "16:00", "17:00"), at("meeting", "15:00", "18:00")), "level");
  assert.equal(outcome(at("here", "16:00", "17:00"), at("study", "15:00", "18:00")), "quiet");
  assert.equal(outcome(at("here", "16:00", "17:00"), at("here", "15:00", "18:00")), null);
  assert.equal(outcome(at("meeting", "18:00", "19:00"), at("study", "15:00", "18:00")), null, "no overlap");
});

test("memory works without localStorage, and never throws", () => {
  const blocked = {
    get localStorage() {
      throw new Error("blocked");
    },
  };
  const m = memory(blocked);
  m.set("role", "mentor");
  assert.equal(m.get("role"), "mentor");
  m.remove("role");
  assert.equal(m.get("role"), undefined);
});

test("memory keeps values in localStorage as JSON", () => {
  const store = new Map();
  const win = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, v),
      removeItem: (k) => store.delete(k),
    },
  };
  memory(win).set("request", { group: "lg38", status: "pending" });
  assert.deepEqual(memory(win).get("request"), { group: "lg38", status: "pending" });
});

test("the request follows the role", () => {
  const made = { group: "lg39", status: "pending", sent: "just now" };
  assert.equal(requestFor("newcomer", made), undefined, "no request, whatever is remembered");
  assert.deepEqual(requestFor("pending", made), made);
  assert.equal(requestFor("pending", undefined).group, "lg38", "the mock-up's own example");
  assert.deepEqual(requestFor("mentor", made), made);
  assert.equal(requestFor("mentor", undefined).group, "lg38", "a first visit has the example to approve");
  assert.equal(requestFor("mentor", null), undefined, "withdrawn is remembered as none");
  assert.equal(requestFor("pending", null).group, "lg38", "the pending newcomer always has one");
});

test("one request at a time (doc 04)", () => {
  const first = askToJoin(undefined, "lg39");
  assert.ok(first.ok);
  assert.deepEqual([first.request.group, first.request.status], ["lg39", "pending"]);

  assert.deepEqual(askToJoin(first.request, "lg38"), { ok: false, reason: "withdraw-first" });
  assert.deepEqual(askToJoin(first.request, "lg39"), { ok: false, reason: "already" });
  assert.deepEqual(askToJoin({ group: "lg39", status: "approved" }, "lg38"), { ok: false, reason: "in-group" });
});

test("a group's years, earliest first", () => {
  assert.deepEqual(years([{ year: 2029 }, { year: 2027 }, { year: 2028 }]), [2027, 2028, 2029]);
});

test("times read as a phone shows them", () => {
  assert.equal(clock("16:30"), "4:30 PM");
  assert.equal(clock("00:15"), "12:15 AM");
  assert.equal(clock("12:00"), "12:00 PM");
  assert.equal(span("16:30", "17:30"), "4:30–5:30 PM");
  assert.equal(span("11:00", "13:00"), "11:00 AM–1:00 PM");
});

test("a meeting is two halves: the dining room, then a room", () => {
  const days = [{ iso: "2026-11-24", weekday: 2 }, { iso: "2026-11-25", weekday: 3 }];
  const all = schedule([{ group: "lg38", weekday: 2, start: "19:00", middle: "20:00", end: "21:00", room: "second" }], days, []);
  assert.deepEqual(
    all.map((b) => [b.space, b.day, b.start, b.end]),
    [
      ["dining", "2026-11-24", "19:00", "20:00"],
      ["second", "2026-11-24", "20:00", "21:00"],
    ],
  );
});

test("a booking lists what it is double booked with, never itself", () => {
  const a = { id: "a", kind: "study", space: "study", day: "d", start: "15:00", end: "18:00" };
  const b = { id: "b", kind: "meeting", space: "study", day: "d", start: "17:00", end: "19:00" };
  const c = { id: "c", kind: "here", space: "study", day: "d", start: "18:00", end: "20:00" };
  assert.deepEqual(clashesWith(a, [a, b, c]).map((x) => x.id), ["b"]);
  assert.deepEqual(clashesWith(b, [a, b, c]).map((x) => x.id), ["a", "c"]);
});

test("an address is checked for a typo before a code is sent", () => {
  assert.ok(looksLikeEmail("lucas@example.org"));
  assert.ok(looksLikeEmail("  lucas@example.org "));
  for (const bad of ["", "lucas", "lucas@", "lucas@example", "lu cas@example.org"]) {
    assert.ok(!looksLikeEmail(bad), bad);
  }
});

test("a US number is read however it is typed; anything else is refused", () => {
  for (const ok of ["(512) 555-0102", "512.555.0102", "512-555-0102", "5125550102", "1 512 555 0102", "+1 (512) 555-0102", " 512 555 0102 "]) {
    assert.equal(usPhone(ok), "+15125550102", ok);
  }
  // Too short, too long, another country, a letter, an area code or
  // exchange starting with 0 or 1, and a + without the 1.
  for (const bad of ["", "555-0102", "512 555 01023", "+44 20 7946 0958", "+65 6123 4567", "512 555 O102", "012 555 0102", "512 155 0102", "+512 555 0102"]) {
    assert.equal(usPhone(bad), undefined, bad);
  }
  assert.equal(showPhone("+15125550102"), "(512) 555-0102");
});

test("asking again replaces the code, and too many asks are refused", () => {
  let s;
  for (let i = 1; i <= MAX_SENDS; i++) {
    const r = sendCode(s, "email", "Lucas@Example.org");
    assert.ok(r.ok, `ask ${i}`);
    s = r.state;
  }
  assert.deepEqual([s.by, s.to], ["email", "lucas@example.org"]);
  assert.deepEqual(sendCode(s, "email", "lucas@example.org").reason, "too-many");
  assert.ok(sendCode(s, "email", "other@example.org").ok, "another address has its own count");
  assert.ok(sendCode(s, "text", "+15125550199").ok, "a number has its own count");
});

test("a code: wrong, then used up after five; right signs in", () => {
  let s = sendCode(undefined, "text", "+15125550199").state;
  let r = tryCode(s, "111111");
  assert.deepEqual([r.result, r.left], ["wrong", 4]);
  for (let i = 0; i < 3; i++) r = tryCode(r.state, "111111");
  assert.deepEqual([r.result, r.left], ["wrong", 1]);
  r = tryCode(r.state, "111111");
  assert.equal(r.result, "used-up");
  assert.equal(tryCode(r.state, MOCK_CODE).result, "used-up", "even the right code, once used up");

  s = sendCode(r.state, "text", "+15125550199").state;
  r = tryCode(s, "246 810");
  assert.equal(r.result, "ok");
  assert.equal(r.account, undefined, "a new number signs up");
});

test("an account is found by its number or its address", () => {
  const as = (by, to) => tryCode(sendCode(undefined, by, to).state, MOCK_CODE).account;
  assert.equal(as("text", usPhone("(512) 555-0102")), "member");
  assert.equal(as("email", "Mateo@example.org"), "member");
  assert.equal(as("text", usPhone("512 555 0189")), "secretary");
  assert.equal(as("email", "daniel@example.org"), "secretary");
});

test("a code that is not six digits is not a try; an expired one needs a new code", () => {
  const s = sendCode(undefined, "email", "lucas@example.org").state;
  const r = tryCode(s, "12345");
  assert.equal(r.result, "malformed");
  assert.equal(r.state.tries, 0);
  assert.equal(tryCode({ ...s, expired: true }, MOCK_CODE).result, "expired");
});

test("first dues wait for a mentor's approval (doc 06)", () => {
  assert.equal(firstDues(undefined, false), "not-yet");
  assert.equal(firstDues({ group: "lg38", status: "pending" }, false), "not-yet");
  assert.equal(firstDues({ group: "lg38", status: "approved" }, false), "due");
  assert.equal(firstDues({ group: "lg38", status: "approved" }, true), "paid");
  assert.equal(firstDues({ group: "lg38", status: "pending" }, true), "not-yet", "paid without approval is not possible");
});

test("first dues make the newcomer a member (doc 03)", () => {
  const approved = { group: "lg38", status: "approved" };
  assert.ok(!memberNow("pending", approved, false));
  assert.ok(memberNow("pending", approved, true));
  assert.ok(!memberNow("newcomer", undefined, true));
  assert.ok(memberNow("member", undefined, false));
  assert.ok(!memberNow("mentor", approved, true), "an alum mentor is not made a member by Lucas's dues");
});

test("a semester stands paid, settled, due or overdue", () => {
  assert.equal(standing({ paid: "Sep 3" }, true), "paid");
  assert.equal(standing({ settled: "paid cash" }, true), "settled");
  assert.equal(standing({}, false), "due");
  assert.equal(standing(undefined, true), "overdue");
});

test("songs: A to Z, and a search over titles then words", () => {
  const songs = [
    { title: "Salve Regina", verses: [["Salve, Regina, mater misericordiae"]] },
    { title: "Amazing Grace", verses: [["Amazing grace! how sweet the sound"], ["Was blind, but now I see."]] },
    { title: "Hail, Holy Queen", verses: [["Salve, salve, salve, Regina!"]] },
  ];
  assert.deepEqual(findSongs(songs, "").map((h) => h.song.title), ["Amazing Grace", "Hail, Holy Queen", "Salve Regina"]);
  assert.deepEqual(
    findSongs(songs, "salve regina").map((h) => [h.song.title, h.in]),
    [
      ["Salve Regina", "title"],
      ["Hail, Holy Queen", "words"],
    ],
  );
  assert.equal(findSongs(songs, "BLIND")[0].line, "Was blind, but now I see.");
  assert.deepEqual(findSongs(songs, "nothing like this"), []);
  assert.equal(fold("Ave, Maríá!"), "ave maria");
});
