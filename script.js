function setupBirthdayIntro(dialog) {
  const action = document.getElementById('delivery-action');
  const title = document.getElementById('delivery-title');
  const message = document.getElementById('delivery-message');
  const label = document.getElementById('delivery-label');
  const icon = document.getElementById('delivery-icon');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const visitKey = 'birthday-post:swinal-18:opened';
  let timer;
  let seen = false;
  try {
    seen = sessionStorage.getItem(visitKey) === 'yes';
  } catch {
    // The card also opens when browser storage is unavailable.
  }

  function setStep(step, greeting, note, buttonText, iconId) {
    dialog.dataset.step = step;
    title.replaceChildren(greeting, Object.assign(document.createElement('em'), { textContent: 'Swinal.' }));
    message.textContent = note;
    label.textContent = buttonText;
    icon.setAttribute('href', iconId);
    action.removeAttribute('aria-disabled');
  }

  function openIntro() {
    setStep('mail', 'For you, ', 'A birthday card from your childhood friend.', 'Open your birthday card', '#i-envelope');
    dialog.returnValue = '';
    dialog.showModal();
    action.focus({ preventScroll: true });
  }

  action.addEventListener('click', () => {
    if (dialog.dataset.step === 'mail') {
      dialog.dataset.step = 'opening';
      action.setAttribute('aria-disabled', 'true');
      timer = setTimeout(() => {
        setStep('candle', 'Make a wish, ', 'Strawberry ice cream, chocolate, and one candle for your eighteenth.', 'Blow out the candle', '#i-candle');
      }, reducedMotion.matches ? 0 : 880);
    } else if (dialog.dataset.step === 'candle') {
      dialog.dataset.step = 'blown';
      action.setAttribute('aria-disabled', 'true');
      message.textContent = 'May your wish come true.';
      label.textContent = 'Happy 18th birthday!';
      icon.setAttribute('href', '#i-spark');
      sprinkle(dialog.querySelector('.candle-scene'));
      timer = setTimeout(() => dialog.close('wish'), reducedMotion.matches ? 0 : 1450);
    }
  });

  dialog.addEventListener('close', () => {
    clearTimeout(timer);
    try {
      sessionStorage.setItem(visitKey, 'yes');
    } catch {
      // Browsing the scrapbook does not require storage.
    }
    const heading = document.getElementById('cover-title');
    if (heading) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      heading.focus({ preventScroll: true });
      if (dialog.returnValue === 'wish' && !reducedMotion.matches) {
        document.querySelector('.hero').animate(
          [{ opacity: 0.3, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
          { duration: 550, easing: 'ease-out' }
        );
      }
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    const replay = document.getElementById('replay-intro');
    replay.hidden = false;
    replay.addEventListener('click', openIntro);
  });

  if (!seen && !location.hash) openIntro();
}

const birthdayIntro = document.getElementById('birthday-intro');
if (birthdayIntro && typeof birthdayIntro.showModal === 'function') {
  setupBirthdayIntro(birthdayIntro);
}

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

function sprinkle(target) {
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
  target.append(burst);
  setTimeout(() => burst.remove(), 1250);
}

document.addEventListener('DOMContentLoaded', () => {
  const wishButton = document.getElementById('wish-button');
  if (!wishButton) return;
  const card = wishButton.closest('.wish-card');
  const label = wishButton.querySelector('span');
  const status = document.getElementById('wish-status');

  function setWishMade(made) {
    card.classList.toggle('wish-made', made);
    label.textContent = made ? 'Light it again' : 'Blow out the candle';
    status.textContent = made ? 'May it come true, Swinal. Happy 18th!' : '';
  }

  wishButton.addEventListener('click', () => {
    const made = !card.classList.contains('wish-made');
    setWishMade(made);
    if (made) sprinkle(card.querySelector('.dessert'));
  });

  birthdayIntro?.addEventListener('close', () => {
    if (birthdayIntro.returnValue === 'wish') setWishMade(true);
  });
});
