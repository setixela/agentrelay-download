const choices=document.querySelectorAll('.choices button');
const views=document.querySelectorAll('.deck img');
function choose(index){
  choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)));
  views.forEach((view,i)=>{
    view.style.setProperty('--i',(i+views.length-index)%views.length);
    view.setAttribute('aria-hidden',String(i!==index));
  });
}
choices.forEach((button,i)=>button.onclick=()=>choose(i));

const input = document.querySelector('.finder input');
const total = document.querySelector('.finder output');
const chapters = [...document.querySelectorAll('.chapters section')].map(section => ({
  section,
  link:document.querySelector('.contents a[href="#'+section.id+'"]'),
  items:[...section.querySelectorAll('article')],
}));
function filter() {
  const term = input.value.trim().toLowerCase();
  let count=0;
  for(const {section,link,items} of chapters){
    const match = link.textContent.toLowerCase().includes(term);
    for (const item of items) {
      const text = item.textContent+' '+item.dataset.keywords;
      item.hidden = !match && !text.toLowerCase().includes(term);
      if(!item.hidden) count++;
    }
    link.hidden = section.hidden = items.every(item=>item.hidden);
  }
  total.value = count;
  document.querySelector('[role=status]').hidden = count>0;
}
input.oninput=()=>{
  filter();
  if(document.querySelector('#index').getBoundingClientRect().top<68){
    document.querySelector('#index').scrollIntoView({behavior:'instant'});
  }
};
document.addEventListener('keydown',event=>{
  if(event.key==='/' && document.activeElement!==input && !event.metaKey && !event.ctrlKey && !event.altKey){
    event.preventDefault();
    input.focus();
    input.select();
  }
});
function showLinkedFeature(){
  const target=document.getElementById(location.hash.slice(1));
  if(target?.closest('[hidden]')){
    input.value='';
    filter();
    target.scrollIntoView();
  }
}
window.addEventListener('hashchange',showLinkedFeature);
showLinkedFeature();
try {
  if(localStorage.getItem('vv-site-motion')==='off')document.documentElement.setAttribute('data-still','');
} catch {}
