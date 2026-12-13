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

  // Flat, overhead view of the printed spread. The paper stack is visible at the fore-edges.
  function renderLookbook(cover, left, right) {
    const trim = 36, width = 1908, height = 1458;
    const book = document.createElement('canvas');
    book.width = width + 2 * trim;
    book.height = height;
    book.setAttribute('aria-hidden', 'true');
    const ctx = book.getContext('2d');
    ctx.translate(trim, 0);

    // Keep the photographs and captions at their printed proportions.
    ctx.save();
    ctx.translate(0, height);
    ctx.rotate(-Math.PI / 2);
    ctx.drawImage(cover, 94, 49, 136, 1302, 0, 0, 282, width);
    ctx.drawImage(cover, 230, 49, 800, 1302, 282, 0, 1176, width);
    ctx.restore();
    ctx.drawImage(left, 2, 3, 952, 1014, 0, 0, width / 2, 1028);
    ctx.drawImage(right, 0, 3, 468, 1014, width / 2, 0, 399, 1028);

    // Window light from the right. Keep the gutter thin and the top and bottom straight.
    const light = ctx.createLinearGradient(0, 0, width, 0);
    for (const [stop, color] of [
      [0,'#18181828'],[.07,'#1919190a'],[.26,'#ffffff08'],
      [.42,'#ffffff17'],[.485,'#ffffff30'],[.498,'#ffffff40'],
      [.5,'#ffffff00'],[.502,'#1d1d1d15'],[.56,'#ffffff16'],
      [.84,'#ffffff26'],[1,'#ffffff30']
    ]) light.addColorStop(stop, color);
    ctx.fillStyle = light;
    ctx.globalAlpha = .62;
    ctx.fillRect(0, 0, width, 1028);
    ctx.globalAlpha = 1;
    ctx.fillRect(0, 1028, width, height - 1028);
    ctx.fillStyle = '#1a19195c';
    ctx.fillRect(width / 2 - 1, 0, 3, height);
    ctx.fillStyle = '#ffffff63';
    ctx.fillRect(width / 2 - 3, 0, 2, height);

    // Fine, irregular edges of the pages catch more light on the right.
    const leaves = [0, 2, 7, 9, 10, 14, 19, 21, 25, 28, 29, 34];
    for (const isLeft of [true, false]) {
      const x = isLeft ? -trim : width;
      const edge = ctx.createLinearGradient(x, 0, x + trim, 0);
      edge.addColorStop(0, isLeft ? '#8b8a89' : '#e5e4e3');
      edge.addColorStop(1, isLeft ? '#cfcecd' : '#f4f3f1');
      ctx.fillStyle = edge;
      ctx.fillRect(x, 1, trim, height - 2);
      for (const dx of leaves) {
        ctx.fillStyle = isLeft ? '#16141282' : '#29282740';
        ctx.fillRect(x + dx, 1, 1, height - 2);
        ctx.fillStyle = '#fff9';
        ctx.fillRect(x + dx + 1, 1, 1, height - 2);
      }
    }
    return book;
  }

  const still = document.querySelector('.ts-origine-still');
  if (still) {
    const pages = [...still.querySelectorAll('img')];
    const mountBook = () => {
      if (!pages.every(img => img.naturalWidth) || still.querySelector('canvas')) return;
      still.append(renderLookbook(...pages));
      still.classList.add('is-bound');
    };
    pages.forEach(img => img.addEventListener('load', mountBook, {once:true}));
    mountBook();
  }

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
