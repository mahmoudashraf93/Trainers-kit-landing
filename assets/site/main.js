const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    toggle.setAttribute('aria-label', expanded ? 'Open menu' : 'Close menu');
    nav.classList.toggle('is-open', !expanded);
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
  });
}

for (const button of document.querySelectorAll('[data-copy]')) {
  const target = document.getElementById(button.dataset.copy);
  if (!target) continue;
  button.hidden = false;
  button.addEventListener('click', async () => {
    const feedback = button.nextElementSibling;
    try {
      // Rendered text omits list markers. Keep intake numbers and question breaks when copying.
      const text = Array.from(target.children, block => {
        if (block.matches('ol, ul')) {
          return Array.from(block.children, (item, index) => {
            const prefix = block.matches('ol') ? (block.start + index) + '. ' : '• ';
            return prefix + item.innerText.trim();
          }).join('\n');
        }
        return block.innerText.trim();
      }).filter(Boolean).join('\n\n');
      await navigator.clipboard.writeText(text);
      feedback.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(target);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = 'Text selected. Use Copy on your device.';
    }
  });
}
