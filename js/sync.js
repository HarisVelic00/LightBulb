const sync = (() => {
  const params = new URLSearchParams(location.search);
  const demo = params.has("demo");
  const status = (text) =>
    (document.getElementById("status").textContent = text);
  const fallBack = () => {
    const next = new URLSearchParams(location.search);
    next.set("demo", "");
    next.set("offline", "");
    location.replace(location.pathname + "?" + next);
  };
  const listeners = {};
  const emit = (key, value) => listeners[key] && listeners[key](value);

  const decode = {
    power: (text) =>
      text === "on" ? true : text === "off" ? false : undefined,
    brightness: (text) => {
      const n = Number(text);
      return Number.isInteger(n) && n >= 1 && n <= 100 ? n : undefined;
    },
  };

  const encode = {
    power: (value) => (value ? "on" : "off"),
    brightness: (value) =>
      String(Math.min(100, Math.max(1, Math.round(value)))),
  };

  if (demo) {
    const prefix = "lightbulb:";
    const read = (key) => JSON.parse(localStorage.getItem(prefix + key));
    window.addEventListener("storage", (event) => {
      if (!event.key || !event.key.startsWith(prefix)) return;
      const key = event.key.slice(prefix.length);
      emit(key, read(key));
    });
    status(
      (params.has("offline") ? "Could not reach the MQTT broker. " : "") +
        "Demo mode: syncs between tabs in this browser",
    );
    return {
      demo,
      set(key, value) {
        localStorage.setItem(prefix + key, JSON.stringify(value));
        emit(key, value);
      },
      on(key, callback) {
        listeners[key] = callback;
        const stored = read(key);
        if (stored !== null) callback(stored);
      },
    };
  }

  if (!window.mqtt) {
    fallBack();
    return { demo, set() {}, on() {} };
  }

  const base = `${TOPIC_PREFIX}/${room}/`;
  const client = mqtt.connect(params.get("broker") || MQTT_URL, {
    connectTimeout: 8000,
    reconnectPeriod: 3000,
  });
  status("Connecting...");

  let everConnected = false;
  const giveUp = setTimeout(() => {
    if (!everConnected) fallBack();
  }, 10000);

  client.on("connect", () => {
    everConnected = true;
    clearTimeout(giveUp);
    client.subscribe(base + "+");
    status("Connected");
  });
  client.on("reconnect", () => status("Reconnecting..."));
  client.on("offline", () => status("Offline"));
  client.on("message", (topic, payload) => {
    const key = topic.slice(base.length);
    if (!decode[key]) return;
    const value = decode[key](payload.toString());
    if (value !== undefined) emit(key, value);
  });

  return {
    demo,
    set(key, value) {
      emit(key, value);
      client.publish(base + key, encode[key](value), { retain: true, qos: 1 });
    },
    on(key, callback) {
      listeners[key] = callback;
    },
  };
})();
