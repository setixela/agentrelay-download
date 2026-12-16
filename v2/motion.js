// Two fields of filaments sweep in from the sides of the workspace.
(() => {
  const canvas = document.querySelector('#aurora');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const hero = document.querySelector('.film-scroll');
  const still = document.createElement('canvas');
  const field = still.getContext('2d');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, horizon, depth, ratio, visible = false, frame, last = 0, clock = 0;
  const stars = [];
  let seed = 8634;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 560; i++) stars.push([random(),random(),random(),random()]);

  function light(g,x,y,rx,ry,color,power) {
    g.save();
    g.translate(x,y);
    g.scale(rx,ry);
    const glow = g.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,'rgba('+color+','+power+')');
    glow.addColorStop(.4,'rgba('+color+','+power*.5+')');
    glow.addColorStop(1,'rgba('+color+',0)');
    g.fillStyle = glow;
    g.fillRect(-1,-1,2,2);
    g.restore();
  }

  function fit() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    horizon = hero.offsetTop + 96;
    depth = Math.min(274, Math.max(96,width*.174));
    ratio = Math.min(2, devicePixelRatio, Math.sqrt(4200000 / (width * height)));
    canvas.width = still.width = Math.round(width*ratio);
    canvas.height = still.height = Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    field.setTransform(ratio,0,0,ratio,0,0);
    field.globalCompositeOperation = 'lighter';
    light(field,width*.07,horizon-depth*.25,width*.37,depth*1.12,'12,84,252',.48);
    light(field,width*.94,horizon-depth*.17,width*.35,depth*1.3,'79,45,223',.46);
    light(field,width*.51,horizon+30,width*.47,depth*.72,'43,80,196',.32);
    for (const [x,y,z,q] of stars) {
      const dim = Math.min(1,Math.abs(.5-x)*2.8);
      const r = .22+z**5*1.04;
      field.fillStyle = 'rgba(196,219,255,'+(.1+q*.6)*dim+')';
      field.beginPath();
      field.arc(x*width,y*height,r,0,Math.PI*2);
      field.fill();
      if (z>.93) light(field,x*width,y*height,r*6,r*6,'84,125,241',q*.42*dim);
    }
    paint();
  }

  function ribbon(right,t) {
    const g=ctx;
    g.save();
    if (right) {g.translate(width,0);g.scale(-1,1)}
    g.translate(0,horizon);
    const side = right ? 1 : -1;
    const near = right ? '157,103,255' : '57,157,255';
    const core = right ? '204,169,255' : '128,202,255';
    const drift = Math.sin(t*.56+side)*.09;
    const roll = Math.cos(t*.45+side)*.085;
    // The strands fan out, cross, then fold behind the native window.
    const path = (s,lower=false) => {
      g.beginPath();
      if (lower) {
        g.moveTo(-12,depth*(-.11+.64*s+roll));
        g.bezierCurveTo(width*.115,depth*(-.1-.93*s),width*.165,depth*(-.88+.51*s+drift),width*.345,depth*(.24+.32*s));
      } else {
        g.moveTo(-12,depth*(-.79+.55*s+drift+side*.13));
        g.bezierCurveTo(width*.067,depth*(-1.19+.68*s+roll),width*.126,depth*(-.38+.99*s+drift),width*.236,depth*(-.24+.48*s+roll));
        g.bezierCurveTo(width*.31,depth*(-.16-.54*s+roll),width*.39,depth*(-.18+.5*s+drift),width*.48,depth*(.32+.46*s));
      }
    };
    const fade=g.createLinearGradient(0,0,width*.48,0);
    fade.addColorStop(0,'rgba('+near+',.92)');
    fade.addColorStop(.3,'rgba('+near+',.85)');
    fade.addColorStop(.67,'rgba(101,115,247,.48)');
    fade.addColorStop(1,'rgba(103,101,248,0)');
    g.strokeStyle=fade;
    for (const lower of [false,true]) {
      const count=lower?36:68;
      for(let i=0;i<count;i++){
        const s=i/count;
        path(s,lower);
        g.globalAlpha=(lower ? .68 : 1)*(.06+.14*(1-s)**4+.072*Math.sin(12*s-t*.75)**4);
        g.lineWidth=.65+.46*Math.cos(s*14+t*.4)**2;
        g.stroke();
      }
      for (const n of [0,.19,.72]) {
        path(n,lower);
        g.globalAlpha=n===0 ? .59 : .22;
        g.lineWidth=n===0?1.4:1;
        g.stroke();
      }
      path(.04,lower);
      const r=(t*.077+(lower ? .45 : 0)+(right ? .34 : 0))%1;
      const x=width*(r*.69-.2);
      const ray=g.createLinearGradient(x-width*.1,0,x+width*.1,0);
      ray.addColorStop(0,'rgba('+core+',0)');
      ray.addColorStop(.5,'rgba('+core+',.93)');
      ray.addColorStop(1,'rgba('+core+',0)');
      g.strokeStyle=ray;
      g.globalAlpha=.7;
      g.lineWidth=1.7;
      g.stroke();
      g.strokeStyle=fade;
    }
    g.globalAlpha=1;
    light(g,width*.023,depth*(-.83+side*.13+drift),width*.155,depth*.45,near,.38);
    light(g,width*.18,depth*(-.33+roll),width*.14,depth*.34,near,.29);
    g.restore();
  }
  function paint() {
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(still,0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    ribbon(false,clock);
    ribbon(true,clock);
    ctx.globalCompositeOperation='source-over';
  }
  function tick(now) {
    if (now-last>=1000/25) {
      clock+=Math.min((now-last)/1000,.1);
      paint();
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !media.matches && !document.documentElement.hasAttribute('data-still') && !document.querySelector('dialog[open]')) {
      frame=requestAnimationFrame(tick);
    }
  }
  fit();
  const resize=new ResizeObserver(fit);
  resize.observe(canvas);
  resize.observe(document.querySelector('.intro'));
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
  document.addEventListener('visibilitychange',refresh);
  media.addEventListener('change',refresh);
  document.addEventListener('motionchange',refresh);
})();
