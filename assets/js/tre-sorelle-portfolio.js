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

  // Project the two printed pages onto a shallow arch on each side of the binding.
  // Render once at print resolution. CSS handles resizing without a frame loop.
  function renderLookbook(cover, left, right) {
    const width = 1908, height = 1376;
    const flat = document.createElement('canvas');
    flat.width = width;
    flat.height = height;
    const art = flat.getContext('2d');
    art.save();
    art.translate(0, height);
    art.rotate(-Math.PI / 2);
    art.drawImage(cover, 94, 49, 936, 1302, 0, 0, height, width);
    art.restore();

    // Align the two original meadow panels with the portrait and captions.
    art.drawImage(left, 2, 3, 952, 1014, 0, 0, width / 2, 1028);
    art.drawImage(right, 0, 3, 468, 1014, width / 2, 0, 399, 1028);

    const book = document.createElement('canvas');
    book.width = width;
    book.height = height + 100;
    book.setAttribute('aria-hidden', 'true');
    const ctx = book.getContext('2d');
    const mid = width / 2;
    for (let x = 0; x < width; x++) {
      const u = Math.abs(x - mid) / mid;
      const arch = 1.56 * (1 - Math.exp(-23 * u)) * Math.exp(-3.65 * u);
      const lift = x < mid ? arch : arch * .92;
      const top = 42 - 32 * lift + 7 * Math.exp(-45 * u);
      const bottom = 42 + height + 15 * lift - 9 * Math.exp(-29 * u);

      // A few visible leaves beneath the printed surface.
      const depth = 12 + 9 * lift - 7 * Math.exp(-17 * u);
      ctx.fillStyle = '#bdb9b4';
      ctx.fillRect(x, bottom - 2, 1, depth + 2);
      ctx.fillStyle = '#e4e0db';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(x, bottom + i * depth / 3, 1, depth / 3 - 1.3);
      }
      ctx.drawImage(flat, x, 0, 1, height, x, top, 1, bottom - top);
    }

    // The same paper finish covers the images, the captions and the white margins.
    ctx.globalCompositeOperation = 'source-atop';
    const light = ctx.createLinearGradient(0, 0, width, 0);
    for (const [stop, color] of [
      [0,'#fff9ee06'],[.31,'#fff9ee00'],[.438,'#fff9ee14'],
      [.474,'#36291405'],[.494,'#261f1936'],[.500,'#1f191365'],
      [.504,'#20191147'],[.526,'#4133220c'],[.57,'#fffaf112'],
      [.72,'#fffaf100'],[1,'#423b3205']
    ]) light.addColorStop(stop, color);
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, book.height);
    const paper = document.createElement('canvas');
    paper.width = 384;
    paper.height = 308;
    const surface = paper.getContext('2d');
    const grain = surface.createImageData(paper.width, paper.height);
    for (let i = 0; i < grain.data.length; i += 4) {
      const tone = Math.random() + Math.random() - 1;
      grain.data.fill(tone < 0 ? 0 : 255, i, i + 3);
      grain.data[i + 3] = Math.abs(tone) * 22;
    }
    surface.putImageData(grain, 0, 0);
    ctx.fillStyle = ctx.createPattern(paper, 'repeat');
    ctx.fillRect(0, 0, width, book.height);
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
