/* ==========================================================
   JOB BOARD DATA — edit this list to add, change or remove listings.
   One object per listing. Copy any line as a template.

   track    : "Summer Research" | "Internship" | "Full-time" | "Fellowship" | "Grad School"
   field    : "National Lab" | "Aerospace" | "Quantum" | "Software & Data" | "Energy" | "Medical" | "Research" | "Policy" | "Education"
   status   : "open" | "rolling" | "opens" | "closed"   (a past `deadline` auto-closes the card)
   deadline : "YYYY-MM-DD" or null   → shows a live countdown when set
   window   : free text, e.g. "Applications typically open Nov, due Feb"
   domain   : employer website domain, used to fetch the logo (e.g. "google.com")
   confirm  : true → card shows "Dates not confirmed – check official page"
   cc       : true → a CC physics grad has worked/studied here (gold badge)
   ========================================================== */
HUB.JOBS = [
  /* ---------- Summer research / REUs (summer 2027 cycle) ---------- */
  { id: "suli-2027", title: "SULI — Science Undergraduate Laboratory Internships (Summer 2027)", org: "U.S. Department of Energy", domain: "energy.gov", location: "17 DOE national laboratories", track: "Summer Research", field: "National Lab", status: "open", deadline: "2027-01-06", window: "Summer 2027 applications close Jan 6, 2027 at 5:00pm EST.", url: "https://science.osti.gov/wdts/suli", notes: "Paid 10-week research appointment with a lab scientist mentor. U.S. citizens / permanent residents. Stipend + housing/travel support.", confirm: true, added: "2026-11-30" },
  { id: "uky-reu", title: "Physics & Astronomy REU", org: "University of Kentucky", domain: "uky.edu", location: "Lexington, KY", track: "Summer Research", field: "Research", status: "open", deadline: "2027-03-15", window: "Summer 2027 applications close Mar 15, 2027.", url: "https://pa.as.uky.edu/reu", notes: "NSF-funded summer research program.", confirm: true, added: "2026-11-30" }

];
