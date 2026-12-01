/* Opportunities board: search, track chips, field/sort, saved listings, countdowns */
(function () {
  "use strict";
  const U = HUBUTIL, esc = U.esc, $ = (s) => document.querySelector(s);
  const KEY = "ccphys-saved-v2";
  let jobs = [], saved = new Set(U.store.get(KEY, []));
  const st = { q: "", track: "All", field: "All", region: "All", topics: new Set(), sort: "deadline", open: false, saved: false, cc: false };

  /* ---------- Location + topic helpers ---------- */
  const REGIONS = ["Colorado", "West", "Southwest", "Midwest", "Northeast & Mid-Atlantic", "South", "Nationwide / Remote", "International"];
  const STATE_REGION = {
    CO: "Colorado",
    CA: "West", WA: "West", OR: "West", MT: "West", UT: "West", ID: "West", NV: "West", WY: "West", AK: "West", HI: "West",
    NM: "Southwest", TX: "Southwest", AZ: "Southwest", OK: "Southwest",
    IL: "Midwest", MI: "Midwest", OH: "Midwest", IN: "Midwest", WI: "Midwest", MN: "Midwest", IA: "Midwest", MO: "Midwest", KS: "Midwest", NE: "Midwest", ND: "Midwest", SD: "Midwest",
    NY: "Northeast & Mid-Atlantic", PA: "Northeast & Mid-Atlantic", MA: "Northeast & Mid-Atlantic", NJ: "Northeast & Mid-Atlantic", MD: "Northeast & Mid-Atlantic", DC: "Northeast & Mid-Atlantic", CT: "Northeast & Mid-Atlantic", RI: "Northeast & Mid-Atlantic", VT: "Northeast & Mid-Atlantic", NH: "Northeast & Mid-Atlantic", ME: "Northeast & Mid-Atlantic", DE: "Northeast & Mid-Atlantic", VA: "Northeast & Mid-Atlantic",
    KY: "South", TN: "South", NC: "South", SC: "South", GA: "South", FL: "South", AL: "South", MS: "South", LA: "South", AR: "South", WV: "South"
  };
  function regionsOf(job) {
    if (job._regions) return job._regions;
    const out = new Set();
    if (job.region) String(job.region).split(/[;|]/).forEach((r) => r.trim() && out.add(r.trim()));
    else {
      const loc = job.location || "";
      (loc.match(/\b[A-Z]{2}\b/g) || []).forEach((c) => STATE_REGION[c] && out.add(STATE_REGION[c]));
      if (/switzerland|sweden|geneva|germany|canada|countries|abroad|europe|uk\b/i.test(loc)) out.add("International");
      if (/nationwide|multiple|any |national lab|laborator|remote|participating|centers/i.test(loc)) out.add("Nationwide / Remote");
      if (!out.size) out.add("Nationwide / Remote");
    }
    return (job._regions = [...out]);
  }
  // explicit `topics` wins; otherwise guess from field + keywords so nothing is untagged
  const GUESS = [
    ["Quantum", /quantum|qubit|ion trap|neutral.atom/i], ["Astro & Space", /space|astro|nasa|orbit|spacecraft|satellite/i],
    ["Energy", /energy|solar|grid|battery|fusion|nuclear/i], ["Climate & Environment", /climate|atmospher|environment|earth|weather/i],
    ["Chemistry", /chemi/i], ["Materials", /material|semiconductor|nano|condensed/i],
    ["Computer Science & Data", /software|data|machine learning|\bml\b|computer|computational|\bai\b/i],
    ["Math & Stats", /statistic|mathemat|applied math/i], ["Engineering", /engineer/i],
    ["Medical & Bio", /medical|health|bio|radiation|clinical/i], ["Physics", /physic|optic|photon|laser/i]
  ];
  function topicsOf(job) {
    if (job._topics) return job._topics;
    let t = Array.isArray(job.topics) ? job.topics.slice() : [];
    if (!t.length) {
      const hay = [job.title, job.field, job.notes, job.org].join(" ");
      GUESS.forEach(([n, re]) => re.test(hay) && t.push(n));
    }
    return (job._topics = t);
  }

  const list = $("#jobs"), count = $("#job-count"), chips = $("#track-chips");

  function days(job) {
    if (!job.deadline) return null;
    return Math.ceil((new Date(job.deadline + "T23:59:59") - new Date()) / 86400000);
  }

  function match(j, skipTrack, skip) {
    skip = skip || {};
    const s = U.jobStatus(j);
    if (!skipTrack && st.track !== "All" && j.track !== st.track) return false;
    if (st.field !== "All" && j.field !== st.field) return false;
    if (!skip.region && st.region !== "All" && !regionsOf(j).includes(st.region)) return false;
    if (!skip.topics && st.topics.size) { const t = topicsOf(j); if (!(t.includes("*") || t.some((x) => st.topics.has(x)))) return false; }
    if (st.open && !(s === "open" || s === "rolling")) return false;
    if (st.saved && !saved.has(j.id)) return false;
    if (st.cc && !j.cc && !/colorado college|\bcc\b/i.test(j.notes || "")) return false;
    if (st.q) {
      const hay = [j.title, j.org, j.location, j.track, j.field, j.notes, j.window, topicsOf(j).join(" "), regionsOf(j).join(" ")].join(" ").toLowerCase();
      return st.q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
    }
    return true;
  }

  function sorted(rows) {
    const rank = (j) => U.STATUS_ORDER[U.jobStatus(j)];
    const dl = (j) => (j.deadline ? new Date(j.deadline).getTime() : Infinity);
    const by = {
      deadline: (a, b) => rank(a) - rank(b) || dl(a) - dl(b) || a.title.localeCompare(b.title),
      newest: (a, b) => String(b.added || "").localeCompare(String(a.added || "")) || a.title.localeCompare(b.title),
      az: (a, b) => a.org.localeCompare(b.org)
    }[st.sort];
    return rows.slice().sort(by);
  }

  function card(j) {
    const s = U.jobStatus(j), d = days(j);
    let when = esc(j.window || "");
    if (j.deadline && s !== "closed") {
      when = `Due ${U.fmtDate(j.deadline)} · <span class="cd ${d <= 14 ? "urgent" : ""}">${d <= 0 ? "today" : d + " day" + (d === 1 ? "" : "s") + " left"}</span>`;
    } else if (j.deadline) when = `Closed ${U.fmtDate(j.deadline)}`;
    const dead = s === "closed";
    return `<article class="job ${dead ? "is-closed" : ""}">
      ${U.logo(j.domain, j.org)}
      <div class="jmain">
        <h3>${esc(j.title)}</h3>
        <div class="org">${esc(j.org)}</div>
        <div class="where">${esc(j.location)}</div>
        ${topicsOf(j)[0] && topicsOf(j)[0] !== "*" ? `<div class="topics-line">${topicsOf(j).slice(0, 5).map(esc).join(" · ")}</div>` : ""}
        <div class="tags">
          <span class="tag tag-gold">${esc(j.track)}</span>
          <span class="tag">${esc(j.field)}</span>
          ${regionsOf(j).slice(0, 2).map((r) => `<span class="tag tag-loc">${esc(r)}</span>`).join("")}
          <span class="tag ${U.STATUS_CLASS[s]}">${U.STATUS_LABEL[s]}</span>
          ${j.cc ? '<span class="tag badge-cc">CC alumni</span>' : ""}
          ${U.isNew(j, 14) ? '<span class="tag tag-warn">New</span>' : ""}
        </div>
        ${j.notes ? `<p class="note">${esc(j.notes)}</p>` : ""}
      </div>
      <div class="side">
        <span class="deadline">${when}</span>
        <div class="row">
          <button type="button" class="save" data-save="${esc(j.id)}" aria-pressed="${saved.has(j.id)}" aria-label="Save ${esc(j.title)}" title="Save">${saved.has(j.id) ? "★" : "☆"}</button>
          <a class="btn btn-gold btn-sm" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer" ${dead ? 'aria-disabled="true" tabindex="-1"' : ""}>${dead ? "Closed" : j.track === "Grad School" ? "View program" : "Apply"} <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>`;
  }

  function render() {
    const tracks = ["All", ...new Set(jobs.map((j) => j.track))];
    chips.innerHTML = tracks.map((t) => {
      const n = jobs.filter((j) => (t === "All" || j.track === t) && match(j, true)).length;
      return `<button type="button" class="chip" data-track="${esc(t)}" aria-pressed="${st.track === t}">${esc(t)}<span class="count">${n}</span></button>`;
    }).join("");
    const allTopics = [...new Set(jobs.flatMap(topicsOf).filter((x) => x !== "*"))].sort();
    $("#topic-chips").innerHTML = allTopics.map((t) => {
      const n = jobs.filter((j) => match(j, false, { topics: true }) && (topicsOf(j).includes("*") || topicsOf(j).includes(t))).length;
      return `<button type="button" class="chip" data-topic="${esc(t)}" aria-pressed="${st.topics.has(t)}">${esc(t)}<span class="count">${n}</span></button>`;
    }).join("");
    const regSel = $("#job-region");
    regSel.innerHTML = '<option value="All">All locations</option>' + REGIONS.map((r) => {
      const n = jobs.filter((j) => match(j, false, { region: true }) && regionsOf(j).includes(r)).length;
      return `<option value="${esc(r)}" ${n ? "" : "disabled"}>${esc(r)} (${n})</option>`;
    }).join("");
    regSel.value = st.region;
    const active = st.q || st.track !== "All" || st.field !== "All" || st.region !== "All" || st.topics.size || st.open || st.saved || st.cc;
    $("#clear-filters").hidden = !active;
    ["open", "saved", "cc"].forEach((k) => { const b = $("#t-" + k); if (b) b.setAttribute("aria-pressed", st[k]); });
    $("#t-saved").firstElementChild.textContent = saved.size;

    const rows = sorted(jobs.filter((j) => match(j)));
    count.textContent = `${rows.length} of ${jobs.length} listings`;
    list.innerHTML = rows.length ? rows.map(card).join("") :
      `<div class="empty"><p><strong>No listings match.</strong></p><button class="btn btn-ghost btn-sm" type="button" id="reset">Reset filters</button></div>`;
  }

  function init(data) {
    jobs = data.jobs;
    const fields = ["All", ...new Set(jobs.map((j) => j.field))].sort((a, b) => (a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)));
    $("#job-field").innerHTML = fields.map((f) => `<option value="${esc(f)}">${f === "All" ? "All sectors" : esc(f)}</option>`).join("");
    $("#job-source").textContent = data.source === "sheet" ? "Built-in list + live Google Sheet (" + data.added + " from sheet)" : "Built-in list (jobs-data.js)";

    $("#job-q").addEventListener("input", (e) => { st.q = e.target.value.trim(); render(); });
    $("#job-field").addEventListener("change", (e) => { st.field = e.target.value; render(); });
    $("#job-region").addEventListener("change", (e) => { st.region = e.target.value; render(); });
    $("#topic-chips").addEventListener("click", (e) => { const b = e.target.closest("[data-topic]"); if (!b) return; const t = b.dataset.topic; st.topics.has(t) ? st.topics.delete(t) : st.topics.add(t); render(); });
    const clearAll = () => { Object.assign(st, { q: "", track: "All", field: "All", region: "All", open: false, saved: false, cc: false }); st.topics = new Set(); $("#job-q").value = ""; $("#job-field").value = "All"; render(); };
    $("#clear-filters").addEventListener("click", clearAll);
    $("#job-sort").addEventListener("change", (e) => { st.sort = e.target.value; render(); });
    chips.addEventListener("click", (e) => { const b = e.target.closest("[data-track]"); if (b) { st.track = b.dataset.track; render(); } });
    ["open", "saved", "cc"].forEach((k) => $("#t-" + k).addEventListener("click", () => { st[k] = !st[k]; render(); }));
    list.addEventListener("click", (e) => {
      const sv = e.target.closest("[data-save]");
      if (sv) { const id = sv.dataset.save; saved.has(id) ? saved.delete(id) : saved.add(id); U.store.set(KEY, [...saved]); render(); return; }
      if (e.target.closest("#reset")) clearAll();
    });
    // deep links: opportunities.html?track=Fellowship&region=Colorado&topic=Quantum,Energy&q=lab
    const p = new URLSearchParams(location.search);
    if (p.get("track")) st.track = p.get("track");
    if (p.get("region")) st.region = p.get("region");
    if (p.get("topic")) p.get("topic").split(",").forEach((t) => st.topics.add(t));
    if (p.get("q")) { st.q = p.get("q"); $("#job-q").value = st.q; }
    render();
  }
  U.loadJobs().then(init);
})();
