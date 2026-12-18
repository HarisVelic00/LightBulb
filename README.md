# LightBulb: real-time remote light control

A virtual light bulb on one page, controlled from another. Press the switch or move the slider on your phone and the bulb on your computer reacts right away. Built as a school IoT project with plain HTML, CSS and JavaScript, and now using **MQTT**, the messaging protocol real IoT devices use.

> No live demo is hosted. Download the project and open `index.html`, or see "Control it from another device" below to host it yourself.

<table>
  <tr>
    <td width="50%" align="center"><img src="images/bulb-on.png" width="100%" alt="Bulb switched on"><br><sub>On</sub></td>
    <td width="50%" align="center"><img src="images/bulb-dim.png" width="100%" alt="Bulb dimmed to 25%"><br><sub>Dimmed to 25%</sub></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="images/bulb-off.png" width="100%" alt="Bulb switched off"><br><sub>Off</sub></td>
    <td width="50%" align="center"><img src="images/controller.png" width="100%" alt="Controller page"><br><sub>Controller page</sub></td>
  </tr>
</table>

## Features

- Turn the bulb on and off, with a click sound
- Dim it from 1 to 100%, low brightness turns warm orange, full brightness is white
- Control it from another device, such as your phone
- A newly opened bulb page shows the current state straight away
- No account, no backend and no build step
- Demo mode that works without internet

## How it works

```mermaid
flowchart LR
    C[Controller page] -- publish --> B[(MQTT broker)]
    B -- subscribe --> L[Bulb page]
    B -- subscribe --> C
```

The pages never talk to each other directly. The controller publishes messages to a broker, and every page that subscribes to the same topics receives them. The messages are _retained_, so the broker remembers the last state and gives it to any page that connects later.

| Topic                              | Message                    |
| ---------------------------------- | -------------------------- |
| `lightbulb-demo/<room>/power`      | `on` or `off`              |
| `lightbulb-demo/<room>/brightness` | a number from `1` to `100` |

The default broker is the free public one from [HiveMQ](https://www.hivemq.com/public-mqtt-broker/), reached over secure WebSockets at `wss://broker.hivemq.com:8884/mqtt`. Pages check every message before using it, so invalid values are ignored.

**Rooms.** Because the public broker is shared, every session gets a random _room_ code, shown as `?room=...` in the address. Only pages with the same room code talk to each other. Open either page and it creates a room, the links between the pages carry it along.

> The public broker is shared and not meant for private data. Anyone who knows or guesses a room code can see and change that bulb, which is fine for a demo, but don't send anything private.

## Run it

Open `index.html` in a browser, click **Open the bulb page**, and put the two tabs side by side. No server or install is needed.

### Control it from another device

Opening the files directly only works on one computer. To use your phone:

1. Put the project on [GitHub Pages](https://pages.github.com/): push it to a repository, then go to **Settings > Pages**, choose the `main` branch and the root folder, and save.
2. Open `https://<your-name>.github.io/<repository>/bulb.html` on your computer.
3. Under the bulb, copy the "Open the controller on another device" link and open it on your phone. That box only appears on a hosted page; if the page is opened as a file, it explains this instead.

Both pages now share a room, so the switch on your phone controls the bulb on your computer.

### Demo mode

Add `?demo` to the address to skip the broker. The two pages then sync through the browser's local storage, which works between tabs in one browser and needs no internet. If the broker can't be reached, the pages switch to demo mode by themselves.

### Use another broker

Add `?broker=` with a WebSocket address, for example `?broker=wss://my-broker.example.com:8884/mqtt`, or change `MQTT_URL` in `js/config.js`.

## Connect a real device

Anything that speaks MQTT can join. An ESP32 or Raspberry Pi can subscribe to `lightbulb-demo/<room>/power` and `lightbulb-demo/<room>/brightness` and drive a real LED, or publish to those topics to act as the controller.

## Project structure

```
index.html          Controller page
bulb.html           Bulb page
css/
  style.css         Styles for both pages
js/
  config.js         Broker address and topic prefix
  room.js           Room code and links between the pages
  sync.js           MQTT and demo mode behind one small interface
  controller.js     Controller logic
  bulb.js           Bulb logic
vendor/
  mqtt.min.js       MQTT.js 5.17.0, so no CDN is needed
  LICENSE.md        MQTT.js licence (MIT)
images/             Screenshots
```

## Third-party code

[MQTT.js](https://github.com/mqttjs/MQTT.js) 5.17.0 is included in `vendor/` under the MIT licence.
