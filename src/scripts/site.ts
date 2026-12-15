import './demo';

const language = document.querySelector<HTMLAnchorElement>('.language')!;
const clock = document.querySelector<HTMLTimeElement>('.location time')!;
const time = new Intl.DateTimeFormat('es-CO', {
  timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
function tick() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = time.format(now);
  window.setTimeout(tick, 60_000 - (Date.now() % 60_000));
}
tick();

function preserveSection() {
  language.hash = location.hash;
}
preserveSection();
window.addEventListener('hashchange', preserveSection);

const copy = document.querySelector<HTMLButtonElement>('.copy')!;
const note = document.querySelector<HTMLElement>('.copy-feedback')!;
const address = document.querySelector<HTMLAnchorElement>('.email a')!;
let feedbackTimer = 0;
copy.hidden = false;
copy.addEventListener('click', async () => {
  window.clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(address.textContent!.trim());
    copy.classList.add('ok');
    note.textContent = copy.dataset.success!;
  } catch {
    copy.classList.remove('ok');
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    note.textContent = copy.dataset.error!;
  }
  feedbackTimer = window.setTimeout(() => {
    copy.classList.remove('ok');
    note.textContent = '';
  }, 2800);
});
