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
    })
    .catch((err)=>{
        console.error('Failed to fetch alerts',err);
    });