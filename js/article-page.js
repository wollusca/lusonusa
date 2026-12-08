// Article page behaviour. The page works without it: every case is shown, the button sends the
// default message. With it: the ticked list goes into the WhatsApp message, and "pick" shows one case.

const cta = document.querySelector('.a-cta a');
const wa = text => `https://wa.me/${cta.dataset.wa}?text=${encodeURIComponent(text)}`;

// ① steps: count the ticks and add the list to the message
const check = document.querySelector('[data-check]');
if (check) {
  const count = document.querySelector('[data-count]');
  const total = +check.dataset.total;
  check.addEventListener('change', () => {
    const have = [...check.querySelectorAll(':checked')].map(i => i.value);
    count.hidden = !have.length;
    count.textContent = count.dataset.label.replace('{n}', have.length).replace('{total}', total);
    cta.href = wa(have.length ? `${cta.dataset.msg}\n\n${have.map(h => `- ${h}`).join('\n')}` : cta.dataset.msg);
  });
}

// ② pick: one case at a time; the button follows the case
const cases = document.querySelector('[data-cases]');
if (cases) {
  cases.dataset.js = '';
  const chips = document.querySelectorAll('[data-case]');
  const show = i => {
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.case === String(i))));
    cases.querySelectorAll('[data-case-panel]').forEach(p => {
      const on = p.dataset.casePanel === String(i);
      p.toggleAttribute('data-on', on);
      if (on && p.dataset.cta) { cta.textContent = p.dataset.cta; cta.dataset.msg = p.dataset.ctaMsg; cta.href = wa(p.dataset.ctaMsg); }
    });
  };
  chips.forEach(c => c.addEventListener('click', e => { e.preventDefault(); show(c.dataset.case); }));
  show(cases.dataset.default);
}
