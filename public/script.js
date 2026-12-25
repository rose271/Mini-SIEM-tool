const nav = document.querySelector('nav');
nav.addEventListener('click', ()=>{
    const clickedLink = event.target.closest('.nav-link');
    if(!clickedLink) return;
    nav.querySelector('.active')?.classList.remove('active');
    clickedLink.classList.add('active');
});