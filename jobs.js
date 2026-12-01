/* Opportunities board: search, track chips, field/sort, saved listings, countdowns */
(function () {
  "use strict";
  const U = HUBUTIL, esc = U.esc, $ = (s) => document.querySelector(s);
  const KEY = "ccphys-saved-v2";
  let jobs = [], saved = new Set(U.store.get(KEY, []));
  const st = { q: "", track: "All", field: "All", sort: "deadline", open: false, saved: false, cc: false };

  const list = $("#jobs"), count = $("#job-count"), chips = $("#track-chips");

  function days(job) {
    if (!job.deadline) return null;
    return Math.ceil((new Date(job.deadline + "T23:59:59") - new Date()) / 86400000);
  }

  function match(j, skipTrack) {
    const s = U.jobStatus(j);
    if (!skipTrack && st.track !== "All" && j.track !== st.track) return false;
    if (st.field !== "All" && j.field !== st.field) return false;
    if (st.open && !(s === "open" || s === "rolling")) return false;
    if (st.saved && !saved.has(j.id)) return false;
    if (st.cc && !j.cc && !/colorado college|\bcc\b/i.test(j.notes || "")) return false;
    if (st.q) {
      const hay = [j.title, j.org, j.location, j.track, j.field, j.notes, j.window].join(" ").toLowerCase();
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
        <div class="tags">
          <span class="tag tag-gold">${esc(j.track)}</span>
          <span class="tag">${esc(j.field)}</span>
          <span class="tag ${U.STATUS_CLASS[s]}">${U.STATUS_LABEL[s]}</span>
          ${j.cc ? '<span class="tag badge-cc">CC alumni</span>' : ""}
          ${U.isNew(j, 14) ? '<span class="tag tag-warn">New</span>' : ""}
        </div>
        ${j.notes ? `<p class="note">${esc(j.notes)}</p>` : ""}
      </div>
      <div class="side">
        <span class="deadline">${when}</span>
        ${j.confirm ? '<span class="confirm">Confirm dates on official page</span>' : ""}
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
    $("#job-field").innerHTML = fields.map((f) => `<option value="${esc(f)}">${f === "All" ? "All fields" : esc(f)}</option>`).join("");
    $("#job-source").textContent = data.source === "sheet" ? "Built-in list + live Google Sheet (" + data.added + " from sheet)" : "Built-in list (jobs-data.js)";

    $("#job-q").addEventListener("input", (e) => { st.q = e.target.value.trim(); render(); });
    $("#job-field").addEventListener("change", (e) => { st.field = e.target.value; render(); });
    $("#job-sort").addEventListener("change", (e) => { st.sort = e.target.value; render(); });
    chips.addEventListener("click", (e) => { const b = e.target.closest("[data-track]"); if (b) { st.track = b.dataset.track; render(); } });
    ["open", "saved", "cc"].forEach((k) => $("#t-" + k).addEventListener("click", () => { st[k] = !st[k]; render(); }));
    list.addEventListener("click", (e) => {
      const sv = e.target.closest("[data-save]");
      if (sv) { const id = sv.dataset.save; saved.has(id) ? saved.delete(id) : saved.add(id); U.store.set(KEY, [...saved]); render(); return; }
      if (e.target.closest("#reset")) { Object.assign(st, { q: "", track: "All", field: "All", open: false, saved: false, cc: false }); $("#job-q").value = ""; $("#job-field").value = "All"; render(); }
    });
    // deep links: opportunities.html?track=Fellowship&q=quantum
    const p = new URLSearchParams(location.search);
    if (p.get("track")) st.track = p.get("track");
    if (p.get("q")) { st.q = p.get("q"); $("#job-q").value = st.q; }
    render();
  }
  U.loadJobs().then(init);
})();


