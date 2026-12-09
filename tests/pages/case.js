// Test page: plays one kind of sound (?kind=audio|detached|video|iframe|webaudio) after Start,
// and measures what the tab really outputs through a capture of its own audio.
const q = new URLSearchParams(location.search);
const kind = q.get("kind");
if (q.get("title")) document.title = q.get("title");
if (q.get("icon")) {
  document.querySelector("link[rel=icon]").href =
    "data:image/svg+xml," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' rx='4' fill='${q.get("icon")}'/></svg>`);
}
const slot = document.getElementById("slot");
let el = null;

if (kind === "audio" || kind === "video") {
  el = document.createElement(kind);
  el.src = "/tone.wav";
  el.loop = true;
  slot.append(el);
}
if (kind === "iframe") {
  const f = document.createElement("iframe");
  f.src = q.get("frame");
  f.allow = "autoplay";
  slot.append(f);
}

const own = { audio: 0.8, video: 0.7, detached: 0.6 };
window.pageVolume = () => (el ? el.volume : null);
window.pageGain = null;

async function startSource() {
  if (kind === "audio" || kind === "video") {
    el.volume = own[kind];
    await el.play();
  } else if (kind === "detached") {
    el = new Audio("/tone.wav");
    el.loop = true;
    el.volume = own.detached;
    await el.play();
  } else if (kind === "webaudio") {
    const c = new AudioContext();
    const o = c.createOscillator();
    o.frequency.value = 440;
    window.pageGain = c.createGain();
    window.pageGain.gain.value = 0.5;
    o.connect(window.pageGain).connect(c.destination);
    o.start();
    window.webAudioCtx = c;
  }
}

async function startMeter() {
  const s = await navigator.mediaDevices.getDisplayMedia({
    video: true,
    audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: false },
    preferCurrentTab: true,
  });
  const c = new AudioContext();
  const an = c.createAnalyser();
  an.fftSize = 4096;
  c.createMediaStreamSource(s).connect(an);
  const buf = new Float32Array(an.fftSize);
  window.rms = () => {
    an.getFloatTimeDomainData(buf);
    let sum = 0;
    for (const x of buf) sum += x * x;
    return Math.sqrt(sum / buf.length);
  };
}

if (q.get("autostart")) startSource();
document.getElementById("start").onclick = async () => {
  if (!q.get("nometer")) await startMeter();
  if (!q.get("autostart")) await startSource();
  window.started = true;
};
