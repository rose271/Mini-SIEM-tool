// Navbar active state
const nav = document.querySelector("nav");
nav.addEventListener("click", (e) => {
  const link = e.target.closest(".nav-link");
  if (!link) return;
  nav.querySelector(".active")?.classList.remove("active");
  link.classList.add("active");
});

const tbody=document.querySelector('tbody');
const searchInput=document.querySelector('#search-input');
let alerts=[];

fetch('/api/alerts')
    .then((res)=>{
        if(!res.ok)
            throw new Error(`server error: HTTP ${res.status}`);
        return res.json();
    })
    .then((rows)=>{
        alerts=rows;
        console.log('successfully fetched alerts', alerts);
        //rendering functions
        renderTable(rows);
        renderCards(rows);
    })
    .catch((err)=>{
        console.error('Failed to fetch alerts',err);
    });

function renderTable(rows)
{
    tbody.innerHTML = rows.length ? rows.map((r)=> 
                    `<tr>
                            <td>ALT-${r.id}</td>
                            <td><span class="badge bg-secondary">${r.a_severity}</span></td>
                            <td>${r.a_title}</td>
                            <td>${r.a_src}</td>
                            <td>${r.a_dst}</td>
                        </tr>`
                    ).join("") : `<tr><td colspan="5" class="text-center">No alerts</td></tr>`;
       
}
const info={
    Critical:   "Severe Intrusion Detected",
    High:       "Severe Intrusion Detected",
    Medium:     "Suspicious Activity Detected",
    Low:        "no low alerts Detected"
}
// const sevKey=(s)=> (s||"low").toLowerCase();
function renderCards(rows)
{
    const counts = {Critical:0, High:0, Medium:0, Low: 0};
    rows.forEach(r => {
        return counts[(r.a_severity || 'Low')]++;
    });
    for(const [label, desc] of Object.entries(info)){
        const key=label.toLowerCase();
        const card=document.querySelector(`#${key}`);
        const n=counts[label];
        card.querySelector('.card-count').textContent=n;
        card.querySelector('.card-title-text').textContent=n ? `${label} Alerts`:`No ${label} alerts`;
        card.querySelector('.card-sub-text').textContent=n ? `${n} ${desc}`:`0 detected`;
    }
}

searchInput.addEventListener('input', ()=>{
    const s=searchInput.value.toLowerCase().trim();
    renderTable(alerts.filter(r=>
        `${r.id} ${r.a_severity} ${r.a_title} ${r.a_src} ${r.a_dst}`.toLowerCase().includes(s)
    ));
})