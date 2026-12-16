(() => {
  const privacy = document.querySelector('#privacy');
  const reveal = () => {
    if (location.hash === '#privacy') {
      privacy.open = true;
      privacy.scrollIntoView({behavior:'instant'});
    }
  };
  addEventListener('hashchange',reveal);
  if (location.hash === '#privacy') addEventListener('load',reveal,{once:true});
  const endpoint = document.querySelector('meta[name="vv-count"]')?.content;
  if (endpoint !== 'https://vibevizor.com/c/v1/hit.php' ||
      !['https://vibevizor.com','https://setixela.github.io'].includes(location.origin)) return;
  const lang = document.documentElement.lang.split('-')[0];
  const choice = document.querySelector('#count-enabled');
  const status = document.querySelector('#count-status');
  const key = 'vv.count.optout';
  function enabled() {
    try {return navigator.globalPrivacyControl !== true && localStorage.getItem(key) !== '1';}
    catch {return false;}
  }
  function sync() {
    choice.checked = enabled();
    status.hidden = choice.checked;
  }
  choice.disabled = navigator.globalPrivacyControl === true;
  choice.addEventListener('change', () => {
    try {
      if (choice.checked) localStorage.removeItem(key);
      else localStorage.setItem(key,'1');
    } catch {choice.disabled=true;}
    sync();
  });
  addEventListener('storage',sync);
  sync();
  function send(event,source='') {
    if(choice.disabled || !enabled()) return;
    fetch(endpoint,{
      method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
      keepalive:true,body:'v=1&e='+event+'&l='+lang+source
    }).catch(()=>{});
  }
  function referrerGroup() {
    if (!document.referrer) return 'direct';
    const groups = {
      reddit: ['reddit.com'], hn: ['news.ycombinator.com'], producthunt: ['producthunt.com'],
      habr: ['habr.com'], github: ['github.com', 'github.io'], x: ['x.com', 'twitter.com', 't.co'],
      mastodon: ['mastodon.social', 'mastodon.online', 'fosstodon.org'],
      bluesky: ['bsky.app'], telegram: ['t.me', 'telegram.org'], dev: ['dev.to'],
      linkedin: ['linkedin.com', 'lnkd.in'],
      search: ['google.com', 'bing.com', 'duckduckgo.com', 'yahoo.com', 'search.brave.com', 'yandex.ru']
    };
    const host = new URL(document.referrer).hostname;
    for (const [group, domains] of Object.entries(groups)) {
      if (domains.some(domain => host === domain || host.endsWith('.' + domain))) return group;
    }
    return 'other';
  }
  try {
    if (enabled() && !sessionStorage.getItem('vv.count.pv')) {
      sessionStorage.setItem('vv.count.pv','1');
      send('pv','&r='+referrerGroup());
    }
  } catch { /* No storage means no reliable per-tab cap. */ }
  document.querySelectorAll('a[data-vv-count="dl"]').forEach(link=>{
    link.addEventListener('click',event=>{if(!event.defaultPrevented)send('dl')});
    link.addEventListener('auxclick',event=>{if(event.button===1 && !event.defaultPrevented)send('dl')});
  });
})();
