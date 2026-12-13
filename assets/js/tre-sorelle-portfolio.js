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
    ctx.drawImage(left, 2, 3, 950, 1014, 0, 0, width / 2, 1028);
    ctx.drawImage(right, 2, 3, 466, 1014, width / 2, 0, 399, 1028);

    // Reflected light on the left leaf and a narrow recess on the right.
    // Match the crease across the photograph and the paper, keeping the ink visible.
    function shade(top, bottom, stops) {
      const light = ctx.createLinearGradient(0, 0, width, 0);
      for (const [stop, color] of stops) light.addColorStop(stop, color);
      ctx.fillStyle = light;
      ctx.fillRect(0, top, width, bottom - top);
    }
    shade(0, 1028, [
      [0,'#18181819'],[.07,'#19191906'],[.26,'#ffffff05'],
      [.435,'#ffffff09'],[.485,'#ffffff16'],[.497,'#ffffff1f'],
      [.4985,'#ffffff13'],[.5,'#0b0a0962'],[.5015,'#0f0e0d47'],
      [.505,'#1211101c'],[.522,'#1313130b'],[.58,'#ffffff0c'],
      [.84,'#ffffff18'],[1,'#ffffff1e']
    ]);
    shade(1028, height, [
      [0,'#18181828'],[.07,'#1919190a'],[.26,'#ffffff08'],
      [.355,'#ffffff0e'],[.406,'#ffffff3c'],[.455,'#ffffff91'],
      [.487,'#ffffffe1'],[.497,'#fdfdfdff'],[.4985,'#f2f2f2ff'],
      [.5,'#a3a3a2ff'],[.5015,'#b9b9b9ff'],[.505,'#dbdbdaff'],
      [.522,'#e1e1e0eb'],[.56,'#eeeeeecc'],[.64,'#ffffff63'],
      [.84,'#ffffff26'],[1,'#ffffff30']
    ]);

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
