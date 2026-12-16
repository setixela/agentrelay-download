// Keep the current section when following an explicit language link.
(() => {
  const links = document.querySelector('.langs');
  if (!links) return;
  links.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link) return;
    if(link.matches('[aria-current]')){
      event.preventDefault();
      return;
    }
    const markers = document.querySelectorAll('main section[id], .chapters article[id], #film');
    const focusLine = Math.max(150,innerHeight * .35);
    const current = [...markers].findLast(marker =>
      marker.getClientRects().length && marker.getBoundingClientRect().top <= focusLine
    );
    link.hash = current?.id || '';
  });
})();
