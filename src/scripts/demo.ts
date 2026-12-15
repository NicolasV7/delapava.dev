import { predictGroup } from './classifier';

const dialog = document.querySelector<HTMLDialogElement>('#classifier')!;
const open = document.querySelector<HTMLButtonElement>('[data-demo]')!;
const species = dialog.querySelector<HTMLElement>('.species')!;
const specimen = dialog.querySelector<HTMLElement>('.specimen strong')!;
const inputs = [...dialog.querySelectorAll<HTMLInputElement>('input[type=range]')];
const groups = dialog.querySelectorAll<HTMLElement>('.prediction > div');
let plot: ReturnType<typeof import('./plot').createPlot> | undefined;

function calculate() {
  const values = inputs.map((input) => input.valueAsNumber);
  const group = predictGroup(values);
  groups.forEach((element, index) => { element.hidden = index !== group; });
  inputs.forEach((input) => { input.nextElementSibling!.textContent = input.value; });
  plot?.update(values, group);
}

function reset() {
  const example = species.querySelector<HTMLInputElement>('input:checked')!;
  const values = example.dataset.stats!.split(',');
  inputs.forEach((input, i) => { input.value = values[i]; });
  specimen.textContent = example.value;
  calculate();
}

if (typeof dialog.showModal === 'function') {
  document.querySelector<HTMLElement>('[data-static]')!.hidden = true;
  open.hidden = false;
  open.addEventListener('click', async () => {
    dialog.showModal();
    dialog.scrollTop = 0;
    if (plot) return;
    // Keep the static figure and the local classifier if the optional module fails to load.
    const module = await import('./plot').catch(() => null);
    if (!module) return;
    plot ??= module.createPlot(dialog);
    calculate();
  });
  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
  species.addEventListener('change', reset);
  dialog.querySelector('.reset')!.addEventListener('click', () => {
    plot?.reset();
    reset();
  });
  inputs.forEach((input) => input.addEventListener('input', calculate));
}
