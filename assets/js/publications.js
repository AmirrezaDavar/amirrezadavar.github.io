// All records remain readable when JavaScript is unavailable.
document.querySelectorAll('[data-publications]').forEach((browser) => {
  const filters = browser.querySelector('.publication-filters');
  const buttons = [...filters.querySelectorAll('button')];
  const entries = [...browser.querySelectorAll('.publication-entry')];

  function applyFilter(filter) {
    let count = 0;
    entries.forEach((entry) => {
      const visible = filter === 'all' || entry.dataset.selected === 'true';
      entry.closest('li').hidden = !visible;
      if (visible) count += 1;
    });
    browser.querySelectorAll('ol.bibliography').forEach((list) => {
      const empty = [...list.children].every((item) => item.hidden);
      list.hidden = empty;
      const heading = list.previousElementSibling;
      if (heading?.classList.contains('bibliography')) heading.hidden = empty;
    });
    browser.querySelectorAll('[data-publication-group]').forEach((group) => {
      group.hidden = [...group.querySelectorAll('ol.bibliography')].every((list) => list.hidden);
    });
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
    browser.querySelector('.publication-count').textContent = filter === 'selected'
      ? `${count} selected papers`
      : `${count} publications and presentations`;
  }

  buttons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
  filters.hidden = false;
  applyFilter(new URLSearchParams(window.location.search).get('filter') === 'all' ? 'all' : 'selected');
});

// Preview videos play only while on screen. The button pauses them, and visitors who ask for reduced motion start paused.
document.querySelectorAll('[data-publications] [data-preview-video]').forEach((wrapper) => {
  const video = wrapper.querySelector('video');
  const toggle = wrapper.querySelector('.preview-video-toggle');
  const icon = toggle.querySelector('i');
  let wanted = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let onScreen = false;

  function update() {
    if (wanted && onScreen) video.play().catch(() => {});
    else video.pause();
    toggle.setAttribute('aria-label', wanted ? 'Pause video' : 'Play video');
    icon.className = wanted ? 'fa-solid fa-pause' : 'fa-solid fa-play';
    wrapper.toggleAttribute('data-paused', !wanted);
  }

  video.controls = false;
  video.muted = true;
  toggle.hidden = false;
  [toggle, video].forEach((control) => control.addEventListener('click', () => {
    wanted = !wanted;
    update();
  }));
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  }, { threshold: 0.25 }).observe(wrapper);
  update();
});
