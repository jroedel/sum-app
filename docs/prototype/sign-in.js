// Signing in, and signing up, which are the same steps (doc 03; doc 14, flow
// 1): a phone number, or an email address as the backup, then a 6-digit
// code, and the first time only, the profile. The rules, and the mock-up's
// stand-in for the server, are in model.js.
import { saved } from "./app.js";
import { MAX_SENDS, looksLikeEmail, sendCode, showPhone, tryCode, usPhone, withRole } from "./model.js";

const steps = ["step-phone", "step-email", "step-code", "step-profile"];
const show = (id) => {
  for (const s of steps) document.getElementById(s).hidden = s !== id;
  document.getElementById("mock-note").hidden = id === "step-profile";
  document.querySelector(`#${id} input`)?.focus();
};

const say = (id, text) => {
  const el = document.getElementById(id);
  el.textContent = text ?? "";
  el.hidden = !text;
};

// The sign-in in progress, kept for the length of the visit: a new code
// replaces the old one, and the count of codes asked for is per number or
// address.
let state = saved.get("sign-in");

// ask sends a code, by "text" or by "email", and fills in the code step to
// match: what it says it was sent to, and the ways out it offers. A man
// waiting on a text is offered email; one waiting on an email is not
// offered a text, since email is where he turned when texts failed.
function ask(by, to) {
  const r = sendCode(state, by, to);
  if (!r.ok) {
    return `You've asked for ${MAX_SENDS} codes. Wait a little, then try again.`;
  }
  state = r.state;
  saved.set("sign-in", state);
  const text = state.by === "text";
  document.getElementById("code-title").textContent = text ? "Check your texts" : "Check your email";
  document.getElementById("sent-to").textContent = text ? showPhone(state.to) : state.to;
  document.getElementById("start-over").textContent = text ? "Use another number" : "Use another address";
  document.getElementById("no-text").hidden = !text;
  return undefined;
}

// toCode moves to the code step after a code was sent, clearing what the
// last attempt left behind.
function toCode() {
  say("code-error");
  document.getElementById("resent")?.remove();
  document.getElementById("step-code").code.value = "";
  show("step-code");
}

document.getElementById("step-phone").addEventListener("submit", (e) => {
  e.preventDefault();
  const typed = e.target.phone.value;
  const phone = usPhone(typed);
  if (!phone) {
    // A + that isn't +1 is a number from abroad, which is never texted
    // (doc 03): say so, rather than calling it a typo.
    const abroad = /^\s*\+(?!\s*1)/.test(typed);
    say("phone-error", abroad
      ? "Codes are texted only to US numbers. Use email instead."
      : "Enter your US phone number, like (512) 555-0123.");
    return;
  }
  const refused = ask("text", phone);
  say("phone-error", refused);
  if (!refused) toCode();
});

document.getElementById("step-email").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = e.target.email.value;
  if (!looksLikeEmail(email)) {
    say("email-error", "Enter your email address, like name@example.com.");
    return;
  }
  const refused = ask("email", email);
  say("email-error", refused);
  if (!refused) toCode();
});

document.getElementById("step-code").addEventListener("submit", (e) => {
  e.preventDefault();
  const r = tryCode(state, e.target.code.value);
  state = r.state;
  saved.set("sign-in", state);

  switch (r.result) {
    case "ok":
      saved.remove("sign-in");
      if (r.account) {
        // He has an account: Home, as who he is.
        window.location.assign(withRole("./", r.account));
      } else {
        say("code-error");
        profileFor(state);
        show("step-profile");
      }
      return;
    case "malformed":
      say("code-error", `Enter the 6 digits from the ${state.by === "text" ? "text" : "email"}.`);
      return;
    case "wrong":
      say("code-error", `That code isn't right. ${r.left === 1 ? "1 try" : `${r.left} tries`} left.`);
      return;
    case "used-up":
      say("code-error", "That code has stopped working after 5 tries. Send a new code.");
      return;
    case "expired":
      say("code-error", "That code is more than 10 minutes old. Send a new code.");
      return;
  }
});

document.getElementById("resend").addEventListener("click", () => {
  const refused = ask(state.by, state.to);
  say("code-error", refused ?? "");
  if (!refused) {
    document.getElementById("step-code").code.value = "";
    say("code-error");
    document.getElementById("resent")?.remove();
    const note = document.createElement("p");
    note.id = "resent";
    note.className = "muted";
    note.setAttribute("role", "status");
    note.textContent = "A new code is on its way. The old one no longer works.";
    document.getElementById("sign-in").before(note);
  }
});

const toEmail = () => {
  say("email-error");
  show("step-email");
};
document.getElementById("use-email").addEventListener("click", toEmail);
document.getElementById("code-by-email").addEventListener("click", toEmail);
document.getElementById("use-phone").addEventListener("click", () => show("step-phone"));
document.getElementById("start-over").addEventListener("click", () =>
  show(state?.by === "email" ? "step-email" : "step-phone"));

document.getElementById("expire").addEventListener("click", () => {
  state = { ...state, expired: true };
  saved.set("sign-in", state);
});

// profileFor asks for whichever of phone and email he didn't sign in with
// (doc 04): a man who came by text gives the email that is his backup, and a
// man who came by email may give a phone, or not, if he has no US number.
// The agreement to the branch's texts is asked either way.
let profileBy = "text";
let profilePhone = "";
function profileFor(s) {
  profileBy = s.by;
  profilePhone = s.by === "text" ? s.to : "";
  document.getElementById("profile-email").hidden = s.by !== "text";
  document.getElementById("profile-phone").hidden = s.by === "text";
  document.getElementById("texts-to").textContent = s.by === "text" ? showPhone(s.to) : "this number";
}

document.getElementById("step-profile").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  if (!f.first.value.trim()) {
    say("profile-error", "Enter your first name, so the branch knows who you are.");
    return;
  }
  if (profileBy === "text" && !looksLikeEmail(f.email.value)) {
    say("profile-error", "Enter your email address, so your code can reach you there if texts don't.");
    return;
  }
  if (profileBy === "email" && f.phone.value.trim() && !usPhone(f.phone.value)) {
    say("profile-error", "Enter a US phone number, like (512) 555-0123, or leave it empty.");
    return;
  }
  if (f.texts.checked && !profilePhone && !f.phone.value.trim()) {
    say("profile-error", "Enter a phone number to get the branch's texts, or leave the box unchecked.");
    return;
  }
  saved.set("profile", { first: f.first.value.trim() });
  // A new man lands on Home as a newcomer with no request (doc 14, flow 1).
  window.location.assign(withRole("./", "newcomer"));
});

show("step-phone");
