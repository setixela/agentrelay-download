for (const picker of document.querySelectorAll('[data-picker]')) {
  const choices = [...picker.querySelectorAll('button[aria-pressed]')];
  const views = picker.querySelector('[data-views]');
  function select(index) {
    choices.forEach((button,i) => button.setAttribute('aria-pressed', String(index === i)));
    [...views.children].forEach((panel,i) => {
      if (views.classList.contains('windows')) {
        panel.style.setProperty('--layer', (i + choices.length - index) % choices.length);
        panel.setAttribute('aria-hidden', String(i !== index));
      } else {
        panel.hidden = i !== index;
      }
    });
  }
  choices.forEach((button,i) => {
    button.onclick = () => select(i);
    button.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const index = (i + (event.key === 'ArrowLeft' ? -1 : 1) + choices.length) % choices.length;
      choices[index].focus();
      select(index);
    };
  });
}
