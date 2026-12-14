
const config = {
  eventStart: "2026-12-22T14:00:00+05:00",
  eventEnd: "2026-12-22T16:00:00+05:00",
  rsvpPhone: "923134696144"
};

const cover = document.getElementById("cover");
const invitation = document.getElementById("invitation");
const card = invitation.querySelector(".card");
const slides = [...card.querySelectorAll(".slide")];
const progress = invitation.querySelector(".progress");
const fills = [...progress.querySelectorAll(".progress-track span")];
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const music = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");
const slideDuration = 8000;
let current = 0;
let elapsed = 0;
let lastFrame;
let frameId;
let gesture;

function showSlide(index) {
  if (index < 0 || index >= slides.length) return;

  const focused = document.activeElement;
  const moveFocus = slides[current].contains(focused)
    || (index === 0 && focused === previous)
    || (index === slides.length - 1 && focused === next);

  current = index;
  elapsed = 0;
  lastFrame = undefined;
  slides.forEach((slide, position) => {
    slide.hidden = index !== position;
    fills[position].style.transform = `scaleX(${position < index ? 1 : 0})`;
  });
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  progress.setAttribute("aria-valuenow", index + 1);
  progress.setAttribute("aria-valuetext", slides[index].getAttribute("aria-label"));
  if (moveFocus) card.focus({ preventScroll: true });
  startProgress();
}

function advanceProgress(now) {
  frameId = undefined;
  if (lastFrame !== undefined) elapsed += now - lastFrame;
  lastFrame = now;
  const fraction = Math.min(1, elapsed / slideDuration);
  fills[current].style.transform = `scaleX(${fraction})`;
  if (fraction < 1) startProgress();
  else if (current < slides.length - 1) showSlide(current + 1);
}

function startProgress() {
  if (invitation.inert || document.hidden || gesture || frameId !== undefined
      || slides[current].querySelector(":focus")) return;
  frameId = requestAnimationFrame(advanceProgress);
}

function pauseProgress() {
  cancelAnimationFrame(frameId);
  frameId = undefined;
  lastFrame = undefined;
}

document.getElementById("open").addEventListener("click", () => {
  playMusic();
  cover.classList.add("open");
  cover.inert = true;
  invitation.inert = false;
  card.focus({ preventScroll: true });
  showSlide(0);
});

function updateMusicToggle() {
  musicToggle.setAttribute("aria-pressed", String(!music.paused));
}

function playMusic() {
  music.play().catch(updateMusicToggle);
}

music.addEventListener("playing", updateMusicToggle);
music.addEventListener("pause", updateMusicToggle);
musicToggle.addEventListener("click", () => {
  if (music.paused) playMusic();
  else music.pause();
});

previous.addEventListener("click", () => showSlide(current - 1));
next.addEventListener("click", () => showSlide(current + 1));

invitation.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  showSlide(current + (event.key === "ArrowRight" ? 1 : -1));
});

card.addEventListener("focusin", (event) => {
  if (slides[current].contains(event.target)) pauseProgress();
});
card.addEventListener("focusout", () => queueMicrotask(startProgress));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseProgress();
  else startProgress();
});

card.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.pointerType === "mouse" || event.target.closest("a, button")) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  pauseProgress();
});

card.addEventListener("pointerup", (event) => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = undefined;
  if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    showSlide(current + (dx < 0 ? 1 : -1));
  }
  startProgress();
});

card.addEventListener("pointercancel", (event) => {
  if (gesture?.id !== event.pointerId) return;
  gesture = undefined;
  startProgress();
});

// ==========================================
// 2. Wedding Countdown Timer
// ==========================================

const eventStart = Date.parse(config.eventStart);
const eventEnd = Date.parse(config.eventEnd);
const countdownDisplay = document.getElementById("countdown");
const countdownLabel = document.getElementById("countdown-label");
const eventStatus = document.getElementById("event-status");
const pakistanClock = document.getElementById("pakistan-clock");
const pakistanTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Karachi",
  hour: "numeric",
  minute: "2-digit",
  hour12: true
});

function tick() {
  const now = Date.now();
  const clockTime = pakistanTime.format(now);
  if (pakistanClock.textContent !== clockTime) pakistanClock.textContent = clockTime;

  countdownLabel.hidden = now >= eventStart;
  if (now >= eventStart) {
    const message = now >= eventEnd ? "تقریبِ ولیمہ اختتام پذیر ہو چکی ہے" : "تقریبِ ولیمہ جاری ہے";
    countdownDisplay.hidden = true;
    eventStatus.hidden = false;
    if (eventStatus.textContent !== message) eventStatus.textContent = message;
    return;
  }

  countdownDisplay.hidden = false;
  eventStatus.hidden = true;
  const n = Math.ceil((eventStart - now) / 1000);

  const countdown = [
    ["d", Math.floor(n / 86400)],
    ["h", Math.floor(n / 3600) % 24],
    ["m", Math.floor(n / 60) % 60],
    ["s", n % 60]
  ];

  for (const [id, value] of countdown) {
    document.getElementById(id).textContent =
      String(value).padStart(2, "0");
  }
}

tick();

setInterval(tick, 1000);

// ==========================================
// 3. Add Wedding Event to Calendar
// ==========================================

function calendarTimestamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

document.getElementById("calendar").onclick = () => {
  const data = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding//Invitation//EN",
    "BEGIN:VEVENT",
    "UID:walima-20261222@wedding.local",
    "DTSTAMP:" + calendarTimestamp(new Date()),
    "DTSTART:" + calendarTimestamp(new Date(config.eventStart)),
    "DTEND:" + calendarTimestamp(new Date(config.eventEnd)),
    "SUMMARY:ولیمہ - اسرار الحق اور سمنہ اخلاق",
    "LOCATION:Spice Villa\\, G.T. Road\\, opposite the NADRA Office\\, Kharian\\,",
    "  Punjab 50090\\, Pakistan",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([data], {
    type: "text/calendar;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;
  a.download = "walima.ics";

  a.click();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
};

// ==========================================
// 4. WhatsApp RSVP
// ==========================================

document.getElementById("rsvp").onclick = () => {
  if (!config.rsvpPhone) {
    alert(
      "Please configure the RSVP phone number in script.js."
    );

    return;
  }

  const message = "میں اپنی حاضری کی تصدیق کرتا ہوں۔";

  const whatsappUrl =
    "https://wa.me/" +
    config.rsvpPhone +
    "?text=" +
    encodeURIComponent(message);

  window.open(whatsappUrl, "_blank", "noopener");
};
