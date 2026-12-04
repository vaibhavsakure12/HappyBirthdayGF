const viewer = document.getElementById('viewer');

if (viewer && typeof viewer.showModal === 'function') {
  const prints = Array.from(document.querySelectorAll('[data-photo]'));
  const image = document.getElementById('viewer-image');
  const caption = document.getElementById('viewer-caption');
  const count = document.getElementById('viewer-count');
  let current = 0;

  function showPhoto(index) {
    current = (index + prints.length) % prints.length;
    const print = prints[current];
    image.src = print.href;
    image.alt = print.querySelector('img').alt;
    caption.textContent = print.querySelector('figcaption').textContent;
    count.textContent = 'PHOTO ' + (current + 1) + ' / ' + prints.length;
    if (!viewer.open) viewer.showModal();
  }

  prints.forEach((print, index) => {
    print.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(index);
    });
  });

  document.getElementById('previous').addEventListener('click', () => showPhoto(current - 1));
  document.getElementById('next').addEventListener('click', () => showPhoto(current + 1));
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  function openLinkedPhoto() {
    const index = prints.findIndex((print) => print.dataset.photo === location.hash.slice(1));
    if (index >= 0) {
      prints[index].focus({ preventScroll: true });
      showPhoto(index);
    }
  }
  viewer.addEventListener('close', () => {
    if (prints.some((print) => '#' + print.dataset.photo === location.hash)) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  });
  window.addEventListener('hashchange', openLinkedPhoto);
  openLinkedPhoto();
}

const wishButton = document.getElementById('wish-button');

if (wishButton) {
  const card = wishButton.closest('.wish-card');
  const label = wishButton.querySelector('span');
  const status = document.getElementById('wish-status');

  function sprinkle() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const burst = document.createElement('div');
    burst.className = 'confetti';
    burst.setAttribute('aria-hidden', 'true');
    const colors = ['#c75460', '#dba947', '#59836a', '#cb8392'];
    for (let i = 0; i < 24; i++) {
      const piece = document.createElement('i');
      const angle = (i / 24) * Math.PI * 2;
      const radius = 48 + Math.random() * 62;
      piece.style.setProperty('--x', Math.cos(angle) * radius + 'px');
      piece.style.setProperty('--y', (Math.sin(angle) * radius - 20) + 'px');
      piece.style.setProperty('--spin', (Math.random() * 320 - 160) + 'deg');
      piece.style.setProperty('--c', colors[i % colors.length]);
      burst.append(piece);
    }
    card.querySelector('.dessert').append(burst);
    setTimeout(() => burst.remove(), 1250);
  }

  wishButton.addEventListener('click', () => {
    const made = card.classList.toggle('wish-made');
    label.textContent = made ? 'Light it again' : 'Blow out the candle';
    status.textContent = made ? 'May it come true, Swinal. Happy 18th!' : '';
    if (made) sprinkle();
  });
}
