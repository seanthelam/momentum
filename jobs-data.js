/* ==========================================================
   JOB BOARD DATA — edit this list to add, change or remove listings.
   One object per listing.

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
  { id: "uky-reu", title: "Physics & Astronomy REU", org: "University of Kentucky (UK)", domain: "uky.edu", location: "Lexington, KY", track: "Summer Research", field: "Research", status: "open", deadline: "2027-03-15", window: "Summer 2027 applications close Mar 15, 2027.", url: "https://pa.as.uky.edu/reu", notes: "NSF-funded 10-week summer research program. May 24 - July 30, 2027. $7000 stipend + housing/travel/meal support.", confirm: true, added: "2026-11-30" },
  { id: "au-reu", title: "Research Experience in Multiscale Modeling of Matter Embracing Disciplines in Engineering and Sciences (REMMMEDIES REU)", org: "Auburn University (AU)", domain: "auburn.edu", location: "Auburn, AL", track: "Summer Research", field: "Research", status: "open", deadline: "2027-02-08", window: "Summer 2027 applications close Feb 8, 2027.", url: "https://kklyukin.github.io/REU/index.html", notes: "NSF-funded 10-week summer research program. May 17 - July 23, 2027. $6365 stipend + housing/travel support.", confirm: true, added: "2026-11-30" },
  { id: "bu-phot-reu", title: "Photonics REU", org: "Boston University (BU)", domain: "bu.edu", location: "Boston, MA", track: "Summer Research", field: "Research", status: "open", deadline: "2027-03-15", window: "Summer 2027 applications close Mar 15, 2027.", url: "https://www.bu.edu/photonics-programs/reu/programs/", notes: "NSF-funded 10-week summer research program. May 30 - Aug 7, 2027. $7000 stipend + housing/travel support.", confirm: true, added: "2026-11-30" },
  { id: "byu-reu", title: "Physics & Astronomy REU", org: "Brigham Young University (BYU)", domain: "byu.edu", location: "Provo, UT", track: "Summer Research", field: "Research", status: "open", deadline: "2027-02-06", window: "Summer 2027 applications close Feb 6, 2027.", url: "https://reu.byu.edu/home", notes: "NSF-funded 10-week summer research program. May 31 - Aug 6, 2027.", confirm: true, added: "2026-11-30" },
   /* ---------- Internships ---------- */
  { id: "cern-ap", title: "Short-Term Internship 2027 - Applied Physics", org: "CERN", domain: "home.cern", location: "Geneva, Switzerland", track: "Internship", field: "National Lab", status: "open", deadline: "2027-01-11", window: "Summer 2027 applications close Jan 11, 2027 at 23:59 (Geneva Time).", url: "https://careers.cern/jobs/short-term-internship-2027-applied-physics/", notes: "1-6 month internship. Monthly allowance of 1593 Swiss Francs", confirm: true, added: "2026-11-30" },
  /* ---------- Full-time / Postbac ---------- */
  { id: "lanl-postbac", title: "Post Bachelors Student", org: "Los Alamos National Laboratory", domain: "lanl.gov", location: "Los Alamos, NM", track: "Postbac", field: "National Lab", status: "rolling", deadline: null, window: "Postbacs have rolling deadlines.", url: "https://lanl.jobs/search/searchjobs?categoryid=970df014-0e9c-4334-b0ae-82ec716f9566", notes: "12 month post-bachelors position to gain research and internship experience in any field (Business, Physics, Chemistry, Engineering, Energy, Environment, Cyber Security, etc.).", cc: true, confirm: true, added: "2026-11-30" },
  /* ---------- Fellowships ---------- */
  
  /* ---------- Graduate School ---------- */
  { id: "g-lund", title: "MSc Experimental Particle & Nuclear Physics", org: "Lund University", domain: "lunduniversity.lu.se", location: "Lund, Sweden", track: "Grad School", field: "Research", status: "open", deadline: "2027-01-15", window: "Application due Jan 15, 2027.", url: "https://www.lunduniversity.lu.se/study/physics-experimental-particle-and-nuclear-physics-master-programme-NAFYK-EXPK", notes: "A recent CC grad is here for experimental particle physics.", cc: true, confirm: true, added: "2026-11-30" }
];
