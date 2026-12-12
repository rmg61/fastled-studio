# FastLED Studio

[Version 1](https://rmg61.github.io/fastled-studio/) · [Version 2 — LightScript](https://rmg61.github.io/fastled-studio/v2/)

Version 2 adds a visual scene builder and readable LightScript language with timed sequences, button events, microphone brightness and FastLED C++ export. Every element retains its own LED count. See [the V2 guide](docs/v2/README.md). Tests: `node tests/lightscript.cjs` and `node tests/v2-integration.cjs`.

A web-based LED layout designer and limited FastLED sketch simulator.

## Run

Open the GitHub Pages site linked in this repository, or run locally:

```sh
python -m http.server 8080 --directory docs
```

Then visit http://localhost:8080. No build or dependencies are required.

## Features

- Place strips, rings, square perimeters, matrices, and individual LEDs.
- Move, resize, rotate, select and delete elements; first LEDs are marked START.
- Connect data OUT to START; simulation follows the wiring order.
- Edit sketches in the right panel, preview effects, and export .ino files.
- NUM_LEDS and the layout count synchronize in both directions.
- Zoom, pan, fit all, and resize all three panels.
- Save/load projects; up to 4,096 LEDs total and 1,024 per resizable element.
- Simulated or live microphone envelope and virtual push button.

Live microphone processing stays in your browser and requires permission, HTTPS, or localhost.

## Limits

This prototype adapts a limited subset of C++ syntax in a Web Worker. It does not compile or run the actual FastLED library. Colors, integer arithmetic, overflow and timing are approximate. Delay yields once per loop and show does not produce intermediate frames. Full C++ sketches, arbitrary headers, palettes, EVERY_N macros, FFT audio and hardware emulation are not supported.

Generated sketches assume WS2812B, GRB order, and data pin 5. Adjust for your hardware. Wiring models a single data chain, with no loops or branches; power and ground are not simulated. Export comments describe index ranges in wiring order. Project coordinates are saved in JSON, not exported as hardware mapping code.

## Controls

Click + Individual LED, then click repeatedly to place LEDs. Escape/Cancel ends placement. Click an item to select it; drag it to move or use its corner handles to resize. Delete removes it unless you are editing text. Wire elements mode connects a clicked source to a clicked destination. Use the connection list to delete wires.

Use the mouse wheel or +/− to zoom. Pan mode, Space+drag with canvas focus, or middle-drag pans. Fit all frames the layout. Green triangle handles resize panels; arrow keys also work, with Shift for larger steps. Reset panel sizes restores defaults.

Numeric #define NUM_LEDS controls the total layout count. The selected resizable element adjusts first, then other resizable elements when needed. Individual LEDs remain one LED each. Adding/deleting elements updates NUM_LEDS automatically. An impossible total is reported without removing layout elements.

## Reference

Independent project; not affiliated with FastLED. See [FastLED API documentation](https://fastled.github.io/dox/) and the [official WebAssembly compiler](https://github.com/FastLED/cli).
