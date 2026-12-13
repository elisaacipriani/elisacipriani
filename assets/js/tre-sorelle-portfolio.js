(() => {
  const screens = document.querySelectorAll('.ts-screen');
  const tabs = document.querySelectorAll('[data-view]');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    const view = Number(tab.dataset.view);
    tabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
    screens.forEach(screen => {
      screen.classList.toggle('light', view !== 0);
      Array.from(screen.children).slice(1).forEach((node, i) => node.hidden = i !== view);
    });
  }));

  const videos = document.querySelectorAll('.ts-add video');
  const play = video => video.play().catch(() => {});
  if (!('IntersectionObserver' in window)) {
    videos.forEach(play);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) play(target);
      else target.pause();
    }
  });
  videos.forEach(video => observer.observe(video));
})();
