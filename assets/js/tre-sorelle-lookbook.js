(() => {
  const video = document.querySelector("#lookbook video");
  if (!video) return;

  const base = "/assets/videos/tre-sorelle/lookbook/";
  const standard = video.querySelector("source").src;
  const hevc = video.canPlayType('video/mp4; codecs="hvc1.2.4.L120.B0"');
  const hls = video.canPlayType("application/vnd.apple.mpegurl");

  // The original iPhone picture is unchanged. Browsers with HEVC but no
  // native HLS can play the same fragmented MP4 as one local object URL.
  async function originalMovie() {
    const parts = ["lookbook-init.mp4", ...[0, 1, 2, 3, 4].map(i => "lookbook-" + i + ".m4s")];
    const bytes = await Promise.all(parts.map(async name => {
      const response = await fetch(base + name);
      if (!response.ok) throw new Error("Missing lookbook segment");
      return response.blob();
    }));
    return URL.createObjectURL(new Blob(bytes, { type: "video/mp4" }));
  }

  async function start() {
    video.muted = true;
    video.autoplay = true;
    if (!hevc) {
      video.src = standard;
      return;
    }
    let url;
    function fallback() {
      if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
      video.src = standard;
    }
    try {
      url = hls ? base + "lookbook.m3u8" : await originalMovie();
      video.addEventListener("error", fallback, { once: true });
      video.src = url;
    } catch {
      fallback();
    }
  }

  if (!("IntersectionObserver" in window)) return start();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    start();
  }, { rootMargin: "800px 0px" });
  observer.observe(video);
})();
