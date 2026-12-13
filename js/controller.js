const power = document.getElementById("power");
const brightness = document.getElementById("brightness");
const level = document.getElementById("level");
let isOn = false;

function click() {
  const audio = new AudioContext();
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "square";
  tone.frequency.value = 1200;
  volume.gain.setValueAtTime(0.08, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.04);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.05);
  tone.onended = () => audio.close();
}

function showPower(value) {
  isOn = value;
  power.textContent = isOn ? "Turn off" : "Turn on";
  power.setAttribute("aria-pressed", String(isOn));
  brightness.disabled = !isOn;
}

function showBrightness(value) {
  brightness.value = value;
  level.textContent = value;
}

showPower(false);
sync.on("power", showPower);
sync.on("brightness", showBrightness);
setupLinks("bulb.html");

power.addEventListener("click", () => {
  click();
  sync.set("power", !isOn);
});

let lastSent = 0;
brightness.addEventListener("input", () => {
  level.textContent = brightness.value;
  const now = Date.now();
  if (now - lastSent >= 100) {
    lastSent = now;
    sync.set("brightness", Number(brightness.value));
  }
});
brightness.addEventListener("change", () => {
  sync.set("brightness", Number(brightness.value));
});
