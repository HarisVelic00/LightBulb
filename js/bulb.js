const bulb = document.getElementById("bulb");

sync.on("power", (isOn) => {
  document.body.classList.toggle("on", isOn);
  bulb.setAttribute("aria-label", "Light bulb, " + (isOn ? "on" : "off"));
});

sync.on("brightness", (value) => {
  document.body.style.setProperty("--level", value / 100);
});

setupLinks("index.html");
