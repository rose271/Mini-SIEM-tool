const nav = document.querySelector("nav");
nav.addEventListener("click", (e) => {
  const link = e.target.closest(".nav-link");
  if (!link) return;
  nav.querySelector(".active")?.classList.remove("active");
  link.classList.add("active");
});

const tbody = document.querySelector("tbody");
const searchInput = document.querySelector("#search-input");
let allAlerts = [];

const META = {
  critical: { label: "critical", desc: "SSH brute force / severe intrusion" },
  high:     { label: "high",     desc: "Port scan / subnet probing" },
  medium:   { label: "medium",   desc: "Suspicious traffic detected" },
  low:      { label: "low",      desc: "Minor / informational activity" },
};

const normSev = (r) => {
  const raw = String(r.a_severity ?? r.severity ?? "low").toLowerCase();
  if (raw === "normal") return "low";
  return META[raw] ? raw : "low";
};

function renderCards(rows) {
  const grouped = { critical: [], high: [], medium: [], low: [] };
  rows.forEach((r) => grouped[normSev(r)].push(r));

  for (const [key, meta] of Object.entries(META)) {
    const card = document.querySelector(`#${key}`);
    const list = grouped[key];
    card.querySelector(".card-count").textContent = list.length;
    card.querySelector(".card-title-text").textContent =
      list.length ? (list[0].a_title ?? list[0].title ?? "Alert") : `No ${meta.label} alerts`;
    card.querySelector(".card-sub-text").textContent =
      list.length ? `${list.length} alert(s) • ${meta.desc}` : "Everything looks quiet";
  }
}

function renderTable(rows) {
  tbody.innerHTML = rows.length
    ? rows.map((r) => {
        const sev = normSev(r);
        const title = r.a_title ?? r.title ?? "PORT_SCAN";
        const src = r.a_src ?? r.source_ip ?? "-";
        const dst = r.a_dst ?? r.dest_ip ?? "-";
        return `
          <tr>
            <td>ALT-${r.id}</td>
            <td><span class="badge bg-secondary text-uppercase">${sev}</span></td>
            <td>${title}</td>
            <td>${src}</td>
            <td>${dst}</td>
          </tr>`;
      }).join("")
    : `<tr><td colspan="5" class="text-center">No alerts found</td></tr>`;
}

searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  renderTable(
    allAlerts.filter((r) =>
      [r.id, r.a_title, r.title, r.a_src, r.source_ip, r.a_dst, r.dest_ip, r.a_severity, r.severity]
        .some((v) => String(v ?? "").toLowerCase().includes(q))
    )
  );
});

fetch("/api/alerts")
  .then((r) => r.json())
  .then((rows) => {
    allAlerts = rows;
    renderCards(rows);
    renderTable(rows);
  })
  .catch(() => {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">Failed to load alerts</td></tr>`;
  });