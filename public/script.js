// Navbar active state
const nav = document.querySelector("nav");
nav.addEventListener("click", (e) => {
  const link = e.target.closest(".nav-link");
  if (!link) return;
  nav.querySelector(".active")?.classList.remove("active");
  link.classList.add("active");
});

const tbody=document.querySelector('tbody');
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
