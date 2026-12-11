// Efectos (script normal)
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}}),{threshold:.25});
document.querySelectorAll('.tl,.sec h2').forEach(el=>io.observe(el));
document.querySelectorAll('.flip').forEach(f=>f.addEventListener('click',()=>f.classList.toggle('on')));
document.querySelectorAll('.prod,.sol>div').forEach(el=>{
  el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    el.style.transform=`perspective(700px) rotateY(${x*18}deg) rotateX(${-y*18}deg) translateZ(10px)`});
  el.addEventListener('pointerleave',()=>el.style.transform='');
});
