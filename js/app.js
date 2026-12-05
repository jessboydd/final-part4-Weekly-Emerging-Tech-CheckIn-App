/* Byte Curious: weekly emerging-tech check-in app
 * Plain JavaScript, no build step. Talks to Supabase through its REST API.
 */
(function () {
  "use strict";

  const { supabaseUrl, supabaseKey } = window.BYTE_CURIOUS_CONFIG;
  const API = supabaseUrl + "/rest/v1/checkins";
  const HEADERS = {
    apikey: supabaseKey,
    Authorization: "Bearer " + supabaseKey,
    "Content-Type": "application/json",
  };

  // Taste-test rating scale (stars -> label)
  const RATINGS = {
    5: "Must adopt",
    4: "Worth exploring",
    3: "Has potential",
    2: "Limited value",
    1: "Not worth pursuing",
  };
  const RATING_HELP = {
    5: "Recommend adopting it.",
    4: "Promising; worth exploring further.",
    3: "Has potential, but needs improvement.",
    2: "Limited usefulness for our needs.",
    1: "Not worth pursuing right now.",
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let entries = []; // last loaded check-ins
  let toolCounter = 0;

  /* ---------------- Views (hash routing) ---------------- */
  function showView() {
    const view = location.hash === "#board" ? "board" : "checkin";
    $("#view-checkin").hidden = view !== "checkin";
    $("#view-board").hidden = view !== "board";
    $$(".tab").forEach((t) => t.setAttribute("aria-current", t.dataset.view === view ? "page" : "false"));
    if (view === "board") loadBoard();
  }
  window.addEventListener("hashchange", showView);


  /* ---------------- Fresh Bites (tools) ---------------- */
  function addTool() {
    toolCounter += 1;
    const n = toolCounter;
    const node = $("#tool-template").content.firstElementChild.cloneNode(true);

    // Give every input a unique id and link its label
    $$("[data-id]", node).forEach((input) => {
      input.id = input.dataset.id + "-" + n;
    });
    $$("label[data-for]", node).forEach((label) => {
      label.htmlFor = label.dataset.for + "-" + n;
    });

    // Star rating: 5 radio buttons, visually shown as stars
    const stars = $(".stars", node);
    const label = $(".rating-label", node);
    for (let i = 1; i <= 5; i++) {
      const id = `rating-${n}-${i}`;
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `rating-${n}`;
      radio.value = String(i);
      radio.id = id;
      radio.className = "star-input";
      const lab = document.createElement("label");
      lab.htmlFor = id;
      lab.className = "star";
      lab.title = `${i} star${i > 1 ? "s" : ""}: ${RATINGS[i]}`;
      lab.innerHTML =
        '<svg aria-hidden="true" viewBox="0 0 24 24" width="40" height="40"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="currentColor" stroke="#3A1410" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      const sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = `${i} star${i > 1 ? "s" : ""}, ${RATINGS[i]}`;
      lab.appendChild(sr);
      radio.addEventListener("change", () => {
        stars.dataset.value = String(i);
        node.dataset.rating = String(i); // card color follows the rating
        label.innerHTML = "";
        const strong = document.createElement("strong");
        strong.textContent = RATINGS[i];
        label.append(strong, " · " + RATING_HELP[i]);
      });
      stars.append(radio, lab);
    }

    $(".remove-tool", node).addEventListener("click", () => {
      node.remove();
      renumberTools();
    });

    $("#tools-list").appendChild(node);
    renumberTools();
    return node;
  }

  function renumberTools() {
    const tools = $$("#tools-list .tool");
    tools.forEach((t, i) => {
      $(".tool-num", t).textContent = `Tool ${i + 1}`;
      $(".remove-tool", t).hidden = tools.length === 1;
    });
  }

  $("#add-tool").addEventListener("click", () => {
    const node = addTool();
    $("input", node).focus();
  });

  $("#no-new-tools").addEventListener("change", (e) => {
    const none = e.target.checked;
    $("#tools-list").hidden = none;
    $("#add-tool").hidden = none;
  });

  /* ---------------- Validation + submit ---------------- */
  function isHttpUrl(value) {
    try {
      const u = new URL(value);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }

  function markInvalid(el, invalid) {
    el.classList.toggle("invalid", invalid);
    el.setAttribute("aria-invalid", invalid ? "true" : "false");
  }

  function collectForm() {
    const errors = [];
    const val = (id) => $("#" + id).value.trim();

    const data = {
      name: val("name"),
      team: val("team"),
      accomplishments: val("accomplishments"),
      goals: val("goals"),
      blockers: val("blockers"),
      no_new_tools: $("#no-new-tools").checked,
      tools: [],
    };

    const required = [
      ["name", "Your Name"],
      ["team", "Team or Department"],
      ["accomplishments", "Weekly Accomplishments"],
      ["goals", "Goals for the Upcoming Week"],
      ["blockers", "Major Challenges / Blockers"],
    ];
    required.forEach(([id, label]) => {
      const empty = !val(id);
      markInvalid($("#" + id), empty);
      if (empty) errors.push(label);
    });

    if (!data.no_new_tools) {
      const tools = $$("#tools-list .tool");
      tools.forEach((t, i) => {
        const nameEl = $('[data-id="tool-name"]', t);
        const descEl = $('[data-id="tool-desc"]', t);
        const linkEl = $('[data-id="tool-link"]', t);
        const notesEl = $('[data-id="tool-notes"]', t);
        const checked = $(".star-input:checked", t);
        const label = `Tool ${i + 1}`;

        const name = nameEl.value.trim();
        const description = descEl.value.trim();
        const link = linkEl.value.trim();

        markInvalid(nameEl, !name);
        markInvalid(descEl, !description);
        const badLink = link !== "" && !isHttpUrl(link);
        markInvalid(linkEl, badLink);
        $(".stars", t).classList.toggle("invalid", !checked);

        if (!name) errors.push(`${label}: name`);
        if (!description) errors.push(`${label}: short description`);
        if (badLink) errors.push(`${label}: link must start with http:// or https://`);
        if (!checked) errors.push(`${label}: rating`);

        data.tools.push({
          name,
          description,
          link,
          rating: checked ? Number(checked.value) : null,
          notes: notesEl.value.trim(),
        });
      });
      if (tools.length === 0) {
        errors.push('Add at least one tool, or tick "I didn\'t evaluate any new tools this week."');
      }
    }

    return { data, errors };
  }

  $("#checkin-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errBox = $("#form-error");
    const { data, errors } = collectForm();

    if (errors.length) {
      errBox.textContent = "Please complete: " + errors.join("; ") + ".";
      errBox.hidden = false;
      const firstBad = $(".invalid", $("#checkin-form"));
      if (firstBad) (firstBad.matches("input,textarea") ? firstBad : $("input", firstBad)).focus();
      return;
    }
    errBox.hidden = true;

    const btn = $("#submit-btn");
    btn.disabled = true;
    btn.textContent = "Submitting…";
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { ...HEADERS, Prefer: "return=minimal" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await res.text());
      $("#checkin-form").hidden = true;
      $("#success").hidden = false;
      $("#success").scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      console.error(err);
      errBox.textContent = "Your check-in could not be saved. Please check your connection and try again.";
      errBox.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = "Submit check-in";
    }
  });

  $("#new-checkin").addEventListener("click", resetForm);

  function resetForm() {
    $("#checkin-form").reset();
    $$(".invalid").forEach((el) => markInvalid(el, false));
    $("#tools-list").innerHTML = "";
    $("#tools-list").hidden = false;
    $("#add-tool").hidden = false;
    toolCounter = 0;
    addTool();
    $("#success").hidden = true;
    $("#checkin-form").hidden = false;
    $("#form-error").hidden = true;
    $("#checkin-form").scrollIntoView({ behavior: "smooth" });
  }

  /* ---------------- Dashboard ---------------- */
  function formatDate(iso) {
    return new Date(iso).toLocaleString(undefined, {
      weekday: "short", month: "short", day: "numeric", year: "numeric",
      hour: "numeric", minute: "2-digit",
    });
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Ratings come from the database; keep them to whole numbers 1-5 for display.
  function normRating(n) {
    const r = Math.round(Number(n));
    return r >= 1 && r <= 5 ? r : 0;
  }

  function starText(n) {
    n = normRating(n);
    return "★".repeat(n) + "☆".repeat(5 - n);
  }

  async function loadBoard() {
    const status = $("#board-status");
    const list = $("#board-list");
    status.textContent = "Loading…";
    status.className = "board-status";
    list.innerHTML = "";
    $("#board-count").textContent = "";
    try {
      const res = await fetch(API + "?select=*&order=created_at.desc", { headers: HEADERS });
      if (!res.ok) throw new Error(await res.text());
      entries = await res.json();
    } catch (err) {
      console.error(err);
      entries = [];
      status.textContent = "Couldn't load check-ins. Please refresh and try again.";
      status.className = "board-status error";
      return;
    }
    status.textContent = "";
    renderBoard();
  }

  function renderBoard() {
    const list = $("#board-list");
    list.innerHTML = "";
    const toolCount = entries.reduce((sum, e) => sum + (e.tools ? e.tools.length : 0), 0);
    const stats = $("#board-count");
    stats.innerHTML = "";
    if (entries.length) {
      [
        [entries.length, entries.length === 1 ? "check-in submitted" : "check-ins submitted", "stat-a"],
        [toolCount, toolCount === 1 ? "tool evaluated" : "tools evaluated", "stat-b"],
      ].forEach(([num, label, cls]) => {
        const tile = el("div", "stat " + cls);
        tile.append(el("span", "stat-num", String(num)), el("span", "stat-label", label));
        stats.append(tile);
      });
    }

    if (!entries.length) {
      const empty = el("div", "panel empty");
      empty.append(el("p", "empty-title", "No check-ins yet."), el("p", null, "Submitted check-ins will appear here."));
      const a = el("a", "btn btn-dark", "Submit a check-in");
      a.href = "#checkin";
      empty.append(a);
      list.append(empty);
      return;
    }

    entries.forEach((entry) => list.append(renderEntry(entry)));
  }

  function renderEntry(entry) {
    const card = el("details", "entry");
    const summary = el("summary", "entry-summary");

    const who = el("div", "entry-who");
    who.append(el("span", "entry-name", entry.name), el("span", "entry-team", entry.team));
    const when = el("time", "entry-date", formatDate(entry.created_at));
    when.dateTime = entry.created_at;

    const chips = el("div", "entry-chips");
    if (entry.no_new_tools || !entry.tools || !entry.tools.length) {
      chips.append(el("span", "chip chip-muted", "No new tools"));
    } else {
      entry.tools.forEach((t) => {
        const chip = el("span", `chip rate-${normRating(t.rating)}`);
        chip.append(el("span", "chip-name", t.name), el("span", "chip-stars", " " + starText(t.rating)));
        chip.title = RATINGS[normRating(t.rating)] || "Not rated";
        chips.append(chip);
      });
    }
    summary.append(who, when, chips, el("span", "entry-toggle", "Details"));
    card.append(summary);

    const body = el("div", "entry-body");
    const cols = el("div", "entry-cols");
    [
      ["Weekly Accomplishments", entry.accomplishments],
      ["Goals for the Upcoming Week", entry.goals],
      ["Major Challenges / Blockers", entry.blockers],
    ].forEach(([title, text]) => {
      const block = el("div", "entry-block");
      block.append(el("h3", null, title), el("p", "prewrap", text));
      cols.append(block);
    });
    body.append(cols);

    const bites = el("div", "entry-bites");
    bites.append(el("h3", null, "Tools & Technologies Evaluated"));
    if (entry.no_new_tools || !entry.tools || !entry.tools.length) {
      bites.append(el("p", null, "No new tools evaluated this week."));
    } else {
      const grid = el("div", "bite-grid");
      entry.tools.forEach((t) => {
        const b = el("div", `bite rate-${normRating(t.rating)}`);
        const head = el("div", "bite-head");
        head.append(el("strong", "bite-name", t.name));
        head.append(el("span", "bite-stars", starText(t.rating)));
        b.append(head, el("p", "bite-rating", `${RATINGS[normRating(t.rating)] || "Not rated"} (${normRating(t.rating)}/5)`));
        b.append(el("p", "prewrap", t.description));
        if (t.link && isHttpUrl(t.link)) {
          const a = el("a", "bite-link", t.link);
          a.href = t.link;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          b.append(a);
        }
        if (t.notes) {
          const notes = el("p", "bite-notes prewrap");
          notes.append(el("span", "bite-notes-label", "Notes: "), document.createTextNode(t.notes));
          b.append(notes);
        }
        grid.append(b);
      });
      bites.append(grid);
    }
    body.append(bites);
    card.append(body);
    return card;
  }

  $("#refresh").addEventListener("click", loadBoard);

  /* ---------------- Export ---------------- */
  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function stamp() {
    return new Date().toISOString().slice(0, 10);
  }

  function csvCell(value) {
    let s = value == null ? "" : String(value);
    // Stop spreadsheet apps from treating text as a formula
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  // CSV: one row per tool evaluated (check-in fields repeat on each row),
  // or one row for a check-in with no new tools.
  function toCSV(rows) {
    const header = [
      "Check-in ID", "Submitted At", "Name", "Team or Department",
      "Weekly Accomplishments", "Goals for the Upcoming Week", "Major Challenges / Blockers",
      "Tool/Tech Name", "Tool Description", "Tool Link", "Rating (1-5)", "Rating Label", "Rating Notes",
    ];
    const lines = [header.map(csvCell).join(",")];
    rows.forEach((e) => {
      const base = [e.id, e.created_at, e.name, e.team, e.accomplishments, e.goals, e.blockers];
      const tools = e.no_new_tools || !e.tools || !e.tools.length ? [null] : e.tools;
      tools.forEach((t) => {
        const toolCols = t
          ? [t.name, t.description, t.link, t.rating, RATINGS[normRating(t.rating)] || "", t.notes]
          : ["(No new tools evaluated this week)", "", "", "", "", ""];
        lines.push(base.concat(toolCols).map(csvCell).join(","));
      });
    });
    return "﻿" + lines.join("\r\n"); // BOM so Excel reads UTF-8 correctly
  }

  function requireData() {
    if (!entries.length) {
      $("#board-status").textContent = "There are no check-ins to export yet.";
      return false;
    }
    return true;
  }

  $("#export-csv").addEventListener("click", () => {
    if (!requireData()) return;
    download(`byte-curious-checkins-${stamp()}.csv`, toCSV(entries), "text/csv;charset=utf-8");
  });

  $("#export-json").addEventListener("click", () => {
    if (!requireData()) return;
    const out = entries.map((e) => ({
      ...e,
      tools: (e.tools || []).map((t) => ({ ...t, rating_label: RATINGS[normRating(t.rating)] || "" })),
    }));
    download(`byte-curious-checkins-${stamp()}.json`, JSON.stringify(out, null, 2), "application/json");
  });

  /* ---------------- Start ---------------- */
  addTool();
  showView();
})();
