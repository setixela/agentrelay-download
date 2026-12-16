(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => document.querySelectorAll(selector);
  const menu = $('.menu-toggle');
  const links = $('#links');
  const setMenu = show => {
    menu.setAttribute('aria-expanded', String(show));
    menu.querySelector('use').setAttribute('href',show?'#close':'#menu');
    links.classList.toggle('open', show);
  };
  menu.onclick = () => {
    setMenu(!links.classList.contains('open'));
    if (links.classList.contains('open')) links.querySelector('a').focus({preventScroll:true});
  };
  document.addEventListener('click',e=>{ if(!menu.contains(e.target))setMenu(false) });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && links.classList.contains('open')) {setMenu(false);menu.focus()}
  });
  $('.nav').addEventListener('focusout',e=>{
    if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
  });

  function notify() { document.dispatchEvent(new Event('motionchange')) }
  const motion=$('#motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion(disabled){
    document.documentElement.toggleAttribute('data-still',disabled);
    motion.setAttribute('aria-pressed',String(disabled));
    motion.textContent=disabled?(document.documentElement.lang==='ru'?'Включить движение':document.documentElement.lang.startsWith('sr')?'Uključi animacije':'Motion reduced'):(document.documentElement.lang==='ru'?'Уменьшить движение':document.documentElement.lang.startsWith('sr')?'Smanji animacije':'Reduce motion');
    motion.disabled=reduced.matches;
    notify();
  }
  let preference=false;
  try { preference=localStorage.getItem('vv-site-motion')==='off' } catch {}
  motion.onclick=()=>{
    preference=!preference;
    try { localStorage.setItem('vv-site-motion',preference?'off':'on') } catch {}
    setMotion(preference);
  };
  setMotion(reduced.matches||preference);
  reduced.addEventListener('change',()=>setMotion(reduced.matches||preference));

  const video=$('#movie');
  const player=$('.picture');
  const seek=$('#seek');
  const clock=$('#film-time');
  const duration=Number(seek.max);
  const play=$('#play-film');
  const sound=$('#sound');
  const speaker=$('#mute');
  const action=$('#fullscreen');
  const failure=$('.media-error');
  const stage=$('.film-stage');
  const chapters=Array.from($$('.scenes button'));
  let currentChapter;
  const stopped=()=>document.documentElement.hasAttribute('data-still');
  let paused=stopped(), inFrame=false;
  function icon(button,id,label){
    button.querySelector('use').setAttribute('href','#'+id);
    button.setAttribute('aria-label',label);
  }
  function updatePlayer(){
    const playing=!video.paused && failure.hidden;
    icon(play,playing?'pause':'play',playing?(document.documentElement.lang==='ru'?'Пауза':document.documentElement.lang.startsWith('sr')?'Pauziraj':'Pause film'):(document.documentElement.lang==='ru'?'Смотреть':document.documentElement.lang.startsWith('sr')?'Pusti video':'Play film'));
    icon(speaker,video.muted?'muted':'volume',video.muted?(document.documentElement.lang==='ru'?'Включить звук':document.documentElement.lang.startsWith('sr')?'Uključi zvuk':'Turn sound on'):(document.documentElement.lang==='ru'?'Без звука':document.documentElement.lang.startsWith('sr')?'Isključi zvuk':'Mute sound'));
    sound.classList.toggle('live',!video.muted && playing);
    sound.lastElementChild.textContent=video.muted?(document.documentElement.lang==='ru'?'Со звуком':document.documentElement.lang.startsWith('sr')?'Pusti sa zvukom':'Play with sound'):(document.documentElement.lang==='ru'?'Без звука':document.documentElement.lang.startsWith('sr')?'Isključi zvuk':'Mute sound');
    player.classList.toggle('playing',playing);
  }
  function advance(){
    const time=video.currentTime;
    const label='0:'+String(Math.floor(time)).padStart(2,'0');
    clock.textContent=label;
    seek.value=time;
    seek.setAttribute('aria-valuetext',label+' of 0:'+duration);
    seek.style.setProperty('--elapsed',100*time/duration+'%');
    const chapter=chapters.findLast(item=>Number(item.dataset.time)<=time);
    if(chapter!==currentChapter){
      currentChapter?.removeAttribute('aria-current');
      chapter?.setAttribute('aria-current','true');
      currentChapter=chapter;
    }
  }
  function startFilm(){
    if(!failure.hidden){
      const position=video.currentTime;
      failure.hidden=true;
      video.load();
      video.currentTime=position;
    }
    video.play().catch(updatePlayer);
  }
  function syncFilm(){
    if(document.fullscreenElement===player||video.webkitDisplayingFullscreen)return;
    if(document.hidden||!inFrame||paused||document.querySelector('dialog[open]'))video.pause();
    else startFilm();
  }
  function togglePlay(){
    paused=!video.paused && failure.hidden;
    if(paused)video.pause();else startFilm();
  }
  function toggleAudio(){
    video.muted=!video.muted;
    if(!video.muted){
      paused=false;
      startFilm();
    }
  }
  play.onclick=togglePlay;
  video.onclick=togglePlay;
  speaker.onclick=toggleAudio;
  sound.onclick=()=>{
    if(video.muted)video.currentTime=0;
    toggleAudio();
    if(!video.muted && innerWidth>700) stage.scrollIntoView({block:'start'});
  };
  action.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(player.requestFullscreen)await player.requestFullscreen();
    else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
    else video.controls=true;
  };
  document.addEventListener('fullscreenchange',()=>{
    icon(action,document.fullscreenElement?'close':'expand',document.fullscreenElement?'Exit full screen':'Full screen');
    syncFilm();
  });
  for (const btn of $$('[data-time]')){
    btn.onclick=()=>{
      video.currentTime=+btn.dataset.time;
      paused=false;
      const rect=video.getBoundingClientRect();
      if(btn.classList.contains('jump') || rect.top<60 || rect.bottom>innerHeight){
        stage.scrollIntoView({block:'start'});
      }
      startFilm();
    };
  }
  video.controls=false;
  if(paused) { video.autoplay=false;video.pause() }
  seek.oninput=()=>{ video.currentTime=Number(seek.value);advance() };
  video.ontimeupdate=advance;
  for(const name of ['play','pause','volumechange','loadedmetadata'])video.addEventListener(name,updatePlayer);
  video.addEventListener('error',()=>{
    paused=true;
    failure.hidden=false;
    updatePlayer();
  });
  video.addEventListener('playing',()=>{
    failure.hidden=true;
    updatePlayer();
  });
  updatePlayer();
  advance();
  const filmView=new IntersectionObserver(([entry])=>{
    inFrame=entry.isIntersecting && entry.intersectionRatio>.1;
    syncFilm();
  },{threshold:[0,.1,.13]});
  filmView.observe(video);
  document.addEventListener('visibilitychange',syncFilm);
  let lastMotion=stopped();
  document.addEventListener('motionchange',()=>{
    if(stopped()!==lastMotion){lastMotion=stopped();paused=lastMotion}
    syncFilm();
    updateLayers();
  });

  const intro=$('.intro');
  const sky=$('.sky');
  const stacks=Array.from($$('.stack'));
  const limit=v=>Math.max(0,Math.min(v,1));
  let scheduled=false;
  function updateLayers(){
    scheduled=false;
    const h=innerHeight;
    const rect=stage.getBoundingClientRect();
    const filmPhase=stopped()?1:limit(1-(rect.top-72)/Math.max(h*.48,218));
    stage.style.setProperty('--phase',filmPhase);
    const y=stopped()?0:Math.min(800,Math.max(0,scrollY));
    intro.style.transform='translateY('+y*.17+'px)';
    intro.style.opacity=1-limit((y-38)/153);
    sky.style.transform='translateY('+y*.3+'px)';
    for(const stack of stacks){
      const bounds=stack.getBoundingClientRect();
      if(!stopped()&&(bounds.top>h+100||bounds.bottom<-100))continue;
      const f=stopped()?0:limit((h-bounds.top)/(h+bounds.height))-.5;
      stack.style.setProperty('--travel',f);
    }
  }
  function schedule(){
    if(!scheduled){scheduled=true;requestAnimationFrame(updateLayers)}
  }
  updateLayers();
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.fonts.ready.then(schedule);

  const gallery=$('#lightbox');
  for(const frame of $$('.foreground')){
    const clip=frame.querySelector('video');
    const still=frame.querySelector('button');
    let hovered=false, visible=false, pending;

    function restore(){
      clearTimeout(pending);
      frame.classList.remove('engaged','playing');
      clip.pause();
    }

    function syncPreview(){
      const wanted=hovered || still.matches(':focus-visible');
      if(!wanted || !visible || stopped() || document.hidden || gallery.open){
        restore();
        return;
      }
      if(frame.classList.contains('engaged'))return;
      frame.classList.add('engaged');
      // Skip media requests when the cursor only crosses a card.
      pending=setTimeout(()=>{
        if(!clip.src)clip.src=clip.dataset.preview;
        clip.muted=true;
        clip.currentTime=0;
        clip.play().catch(error=>{
          if(error.name!=='AbortError')restore();
        });
      },120);
    }
    clip.onplaying=()=>{
      if(!clip.paused && frame.classList.contains('engaged'))frame.classList.add('playing');
    };
    clip.onerror=restore;
    frame.onpointerenter=event=>{
      if(event.pointerType==='touch')return;
      hovered=true;
      syncPreview();
    };
    frame.onpointerleave=frame.onpointercancel=()=>{
      hovered=false;
      syncPreview();
    };
    still.onfocus=still.onblur=syncPreview;
    document.addEventListener('motionchange',syncPreview);
    document.addEventListener('visibilitychange',syncPreview);
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      syncPreview();
    }).observe(frame);
  }
  const image=$('#full-image');
  const viewport=$('.viewport');
  function open(dialog){
    if(!dialog.open) dialog.showModal();
    notify();
  }
  $$('dialog').forEach(dialog=>{
    dialog.querySelector('.dismiss').onclick=()=>dialog.close();
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    });
    dialog.addEventListener('close',notify);
  });
  const titles={
    sprint:(document.documentElement.lang==='ru'?'Спринт':document.documentElement.lang.startsWith('sr')?'Sprint':'Sprint'), workspace:(document.documentElement.lang==='ru'?'Рабочее пространство':document.documentElement.lang.startsWith('sr')?'Radni prostor':'Workspace'), cli:(document.documentElement.lang==='ru'?'CLI-сессии':document.documentElement.lang.startsWith('sr')?'CLI sesije':'CLI sessions'),
    progress:'Supervisor', review:(document.documentElement.lang==='ru'?'Запрос ревью':document.documentElement.lang.startsWith('sr')?'Zahtev za pregled':'Review request'), studio:(document.documentElement.lang==='ru'?'Проект Orbit':document.documentElement.lang.startsWith('sr')?'Projekat Orbit':'Orbit workspace'),
    files:(document.documentElement.lang==='ru'?'Файлы':document.documentElement.lang.startsWith('sr')?'Fajlovi':'File browser'), editor:(document.documentElement.lang==='ru'?'Редактор':document.documentElement.lang.startsWith('sr')?'Uređivač teksta':'Text editor'), notebook:(document.documentElement.lang==='ru'?'Заметки проекта':document.documentElement.lang.startsWith('sr')?'Beleške projekta':'Project notes')
  };

  const tabs=Array.from($$('.tool-tabs [role="tab"]'));
  const panelFor=tab=>document.getElementById(tab.getAttribute('aria-controls'));
  function selectTool(tab){
    for(const item of tabs){
      const selected=item===tab;
      item.tabIndex=selected?0:-1;
      item.setAttribute('aria-selected',String(selected));
      panelFor(item).hidden=!selected;
    }
  }
  for(const [index,tab] of tabs.entries()){
    tab.onclick=()=>selectTool(tab);
    tab.onpointerenter=()=>{panelFor(tab).querySelector('img').loading='eager'};
    tab.onkeydown=e=>{
      const destinations={
        ArrowRight:(index+1)%tabs.length,
        ArrowLeft:(index+tabs.length-1)%tabs.length,
        Home:0, End:tabs.length-1
      };
      const target=tabs[destinations[e.key]];
      if(!target)return;
      e.preventDefault();
      selectTool(target);
      target.focus({preventScroll:true});
    };
  }
  function zoom(on,anchorX=.5,anchorY=.5){
    viewport.classList.toggle('zoom',on);
    $('#magnify').setAttribute('aria-pressed',String(on));
    $('#magnify').textContent=on?(document.documentElement.lang==='ru'?'Вписать в окно':document.documentElement.lang.startsWith('sr')?'Uklopi u prozor':'Fit to window'):(document.documentElement.lang==='ru'?'В натуральную величину':document.documentElement.lang.startsWith('sr')?'Stvarna veličina':'Actual size');
    viewport.scrollTo(on?image.offsetWidth*anchorX-viewport.clientWidth/2:0,on?image.offsetHeight*anchorY-viewport.clientHeight/2:0);
  }
  $$('button[data-still]').forEach(button=>{
    button.onclick=()=>{
      const name=button.dataset.still;
      const still=button.querySelector('img') ||
        button.closest('figure')?.querySelector('button[data-still="'+name+'"] img');
      image.src=$('#save-image').href=still?.src || new URL('media/',document.querySelector('script[src*="site.js"]').src).href+name+'.webp?v=8';
      image.alt=still?.alt ||
        'Supervisor and two workers updating the search feature in Orbit.';
      $('#still-name').textContent=titles[name] || $('#tab-'+name).textContent;
      open(gallery);
      zoom(false);
    };
  });
  $('#magnify').onclick=()=>zoom(!viewport.classList.contains('zoom'));
  image.onclick=e=>zoom(!viewport.classList.contains('zoom'),e.offsetX/image.offsetWidth,e.offsetY/image.offsetHeight);
})();
