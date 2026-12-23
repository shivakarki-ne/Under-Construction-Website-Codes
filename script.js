(() => {
  "use strict";

  // Keep the dates in Nepal time (UTC+05:45). Update these values if the
  // project schedule or planned opening date changes.
  const PROJECT_START = new Date("2026-12-05T00:00:00+05:45");
  const OPENING_DATE = new Date("2027-02-17T00:00:00+05:45");
  const MILESTONES = [
    { id: "plan", date: new Date("2026-12-05T00:00:00+05:45"), label: "Planning completed" },
    { id: "design", date: new Date("2026-12-20T00:00:00+05:45"), label: "Design completed" },
    { id: "build", date: new Date("2027-01-31T00:00:00+05:45"), label: "Build stage completed" },
    { id: "test", date: new Date("2027-02-10T00:00:00+05:45"), label: "Testing stage begins" },
    { id: "launch", date: OPENING_DATE, label: "Portfolio launch" }
  ];
  const $ = (id) => document.getElementById(id);
  const pad = (value) => String(value).padStart(2, "0");

  function updateCountdown(now) {
    const remaining = Math.max(0, OPENING_DATE.getTime() - now.getTime());
    const totalSeconds = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };

    Object.entries(values).forEach(([id, value]) => {
      const element = $(id);
      if (element) element.textContent = id === "days" ? String(value) : pad(value);
    });

    if (remaining === 0) {
      const label = document.querySelector(".countdown");
      if (label) label.setAttribute("aria-label", "The planned opening date has arrived.");
      const opening = document.querySelector(".opening-date");
      if (opening) opening.innerHTML = "It's opening day. Welcome!";
    }
  }

  function updateProgress(now) {
    const start = PROJECT_START.getTime();
    const end = OPENING_DATE.getTime();
    const current = now.getTime();
    const percentage = end <= start ? 100 : Math.min(100, Math.max(0, ((current - start) / (end - start)) * 100));
    const rounded = Math.round(percentage);
    const fill = $("progress-fill");
    const value = $("progress-value");
    const track = $("progress-track");
    const note = $("progress-note");

    if (fill) fill.style.width = rounded + "%";
    if (value) value.textContent = rounded + "%";
    if (track) track.setAttribute("aria-valuenow", String(rounded));
    if (note) {
      note.textContent = current >= end
        ? "The planned opening date has arrived."
        : "Date-based timeline progress from 5 December 2026 to 17 February 2027.";
    }
  }

  function updateRoadmap(now) {
    let completed = 0;
    let currentStage = null;

    MILESTONES.forEach((milestone, index) => {
      const item = document.querySelector('[data-stage="' + milestone.id + '"]');
      if (!item) return;

      item.classList.remove("is-complete", "is-current");
      if (now.getTime() >= milestone.date.getTime()) {
        item.classList.add("is-complete");
        completed += 1;
      } else if (!currentStage) {
        item.classList.add("is-current");
        currentStage = milestone;
      }
    });

    const status = $("roadmap-status");
    if (!status) return;

    if (now.getTime() >= OPENING_DATE.getTime()) {
      status.textContent = "Launch date reached — the planned opening day is here.";
    } else if (currentStage) {
      const dateText = currentStage.date.toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kathmandu"
      });
      status.textContent = "Current stage: " + currentStage.id.charAt(0).toUpperCase() + currentStage.id.slice(1) + ". Next milestone: " + dateText + ".";
    } else {
      status.textContent = completed + " of " + MILESTONES.length + " milestones completed.";
    }
  }

  function updatePage() {
    const now = new Date();
    updateCountdown(now);
    updateProgress(now);
    updateRoadmap(now);
  }

  function init() {
    const year = $("year");
    if (year) year.textContent = String(new Date().getFullYear());
    updatePage();
    window.setInterval(updatePage, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
