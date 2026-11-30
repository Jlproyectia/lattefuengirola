(() => {
  const track = document.querySelector('#reels-track');
  if (!track) return;
  const cards = [...track.querySelectorAll('.reel-card')];
  const dots = document.querySelector('.reels-dots');
  const count = document.querySelector('#reels-count');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let stops = [], page = 0;
  function update() {
    page = stops.reduce((best, stop, i) => Math.abs(stop - track.scrollLeft) < Math.abs(stops[best] - track.scrollLeft) ? i : best, 0);
    [...dots.children].forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === page)));
    const bounds = track.getBoundingClientRect();
    const visible = cards.map((card, i) => ({ i, rect: card.getBoundingClientRect() })).filter(({ rect }) => rect.left >= bounds.left - 2 && rect.right <= bounds.right + 2);
    if (visible.length) count.textContent = `${visible[0].i + 1}–${visible.at(-1).i + 1} / ${cards.length}`;
  }
  function go(index) {
    const target = (index + stops.length) % stops.length;
    track.scrollTo({ left: stops[target], behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  function layout() {
    const step = cards[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 0);
    const perPage = Math.max(1, Math.floor((track.clientWidth + 12) / step));
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    stops = [0];
    for (let x = perPage * step; x < max - 2; x += perPage * step) stops.push(x);
    if (max > 2) stops.push(max);
    dots.replaceChildren();
    stops.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Mostrar grupo ${i + 1} de Reels`);
      dot.addEventListener('click', () => go(i));
      dots.append(dot);
    });
    update();
  }
  document.querySelector('#reels-prev').addEventListener('click', () => go(page - 1));
  document.querySelector('#reels-next').addEventListener('click', () => go(page + 1));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.target.tagName === 'VIDEO') return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();go(page + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  new ResizeObserver(layout).observe(track);
  const videos = [];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (!entry.isIntersecting) entry.target.querySelector('video')?.pause(); });
  }, { threshold: 0.5 });
  cards.forEach((card, index) => {
    const trigger = card.querySelector('.reel-trigger');
    const video = document.createElement('video');
    video.className = 'reel-inline-video';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.tabIndex = 0;
    video.setAttribute('aria-label', 'Reel ' + (index + 1) + ' de Latte Brew Lab');
    video.setAttribute('controlslist', 'nofullscreen noremoteplayback');
    video.disablePictureInPicture = true;
    video.poster = card.querySelector('img').src;
    video.hidden = true;
    const message = document.createElement('span');
    message.className = 'reel-error';
    message.setAttribute('role', 'status');
    message.hidden = true;
    card.append(video, message);
    videos.push(video);
    observer.observe(card);
    trigger.addEventListener('click', () => {
      videos.forEach(other => { if (other !== video) other.pause(); });
      message.hidden = true;
      if (!video.getAttribute('src')) video.src = card.dataset.video;
      trigger.hidden = true;
      video.hidden = false;
      video.focus({ preventScroll: true });
      video.play().catch(() => {
        message.textContent = 'Pulsa play para reproducir.';
        message.hidden = false;
      });
    });
    video.addEventListener('play', () => {
      message.hidden = true;
      videos.forEach(other => { if (other !== video) other.pause(); });
    });
    video.addEventListener('ended', () => {
      video.hidden = true;
      trigger.hidden = false;
      video.currentTime = 0;
      if (document.activeElement === video) trigger.focus({ preventScroll: true });
    });
    video.addEventListener('error', () => {
      video.hidden = true;
      trigger.hidden = false;
      video.removeAttribute('src');
      message.textContent = 'No se ha podido cargar. Pulsa para reintentar.';
      message.hidden = false;
    });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) videos.forEach(video => video.pause());
  });
  layout();
})();
