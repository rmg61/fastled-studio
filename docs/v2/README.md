# FastLED Studio Version 2

Version 2 adds LightScript 0.1: a readable LED scene language, visual scene builder, simulator, and Arduino/FastLED C++ generator. Version 1 remains separate.

Hosted entry: https://rmg61.github.io/fastled-studio/v2/

## Start locally

Run `python -m http.server 8080 --directory dist` from this folder, then visit http://localhost:8080. No build or dependencies are needed. The Version 1 link assumes the hosted `/v2/` path; for a standalone local copy, open Version 1 separately.

## Workflow

1. Place LED elements. Every strip, ring, square and matrix has its own count; individual LEDs stay at one. The project total is the sum.
2. Select an element to rotate, resize, or divide it into named ranges. Wire elements in their physical data order.
3. Use New program from layout for a fresh example, or Update target ranges to preserve existing scenes while rebinding the layout. Newly introduced targets are initially off.
4. In Visual, choose a scene, effect, color, period and direction. Add scenes and sequence steps. Scenes run their target effects in parallel.
5. Switch to Script to edit LightScript directly, then Apply & play. Script errors show a line number and leave the previous valid program intact.
6. Export .ino or inspect the C++ tab. Configure the hardware settings for your board before compiling/uploading.

Save project includes the layout and script. Save .light stores just the readable program. Existing Version 1 layout projects can be loaded and given a new LightScript program.

## LightScript 0.1

```text
target "Right half" = element 1 leds 0 to 29
target "Left half" = element 1 leds 30 to 59

scene "Calm"
  "Right half": breathe blue every 3 seconds
  "Left half": rainbow clockwise over 6 seconds

scene "Celebration"
  "Right half": chase gold clockwise over 1.5 seconds
  "Left half": sparkle white every 1.5 seconds

sequence "Show"
  play "Calm" for 8 seconds
  play "Celebration" for 4 seconds
  repeat

start "Show"

when button pressed
  play "Celebration" for 5 seconds
  return to previous scene

brightness 100%
```

Use double quotes for names and indent scene/event/sequence instructions. LED ranges are inclusive, local to an element, and start at zero. Target ranges cannot overlap. Unspecified targets in a scene are off. Wiring determines global indices for preview and generated C++.

Effects: `solid COLOR`, `breathe COLOR every N seconds`, `rainbow clockwise over N seconds`, `chase COLOR clockwise over N seconds`, `sparkle COLOR every N seconds`, and `gradient COLOR clockwise every N seconds`. Rainbow/chase/gradient also accept counterclockwise. Gradient is a moving colored wave.

Colors: red, green, blue, cyan, purple, pink, gold, orange, white, black, yellow, or #RRGGBB. Rainbow uses a full hue cycle. Periods are 0.05–3600 seconds and scene durations are 0.05–86400 seconds, rounded to milliseconds.

One repeating/non-repeating sequence and one button event are supported. A button press pauses the base sequence, plays its event scene, and resumes the previous timeline at the same position. Further presses during an active event are ignored. A non-repeating sequence continues displaying its last scene. `brightness follows microphone level` replaces fixed program brightness; the microphone slider provides a simulated envelope without permission. Live mic processing remains local to the browser.

## Implementation and limits

The visual builder and text parser share a validated scene model. Preview evaluates that model directly; export turns it into FastLED C++. V2 does not execute that generated C++ in the browser or accept arbitrary C++ sketches. Use Version 1 for the limited sketch adapter.

The generated sketch uses WS2812B, GRB, data pin 5, an active-low button on pin 2, and an analog microphone envelope on A0 normalized to 0–1023. Adjust chipset, pins and ADC scale as needed. I2S microphone decoding and FFT are not implemented. Brightness is also limited by the workspace brightness slider. Floating-point math, actual LED calibration and frame timing can differ on hardware.

Limits: 4096 LEDs, 1024 per resizable element, 64 scenes, 4096 targets, 256 sequence steps, 65535 effect assignments, and 1 MB of script text. Hardware RAM and CPU limits may be lower. C++ hardware compilation/upload has not been verified in this environment.

Parser/runtime, scene timing, event resume, mic brightness, project persistence, individual element counts and C++ generation have automated checks. The editor and preview were also exercised in Chrome.

Matrices use explicit Rows and Columns, calculate their own LED count, and retain equal horizontal/vertical spacing. A 16×16 matrix has 256 LEDs and square geometry.

Open Language help (or F1) for the searchable, resizable LightScript 0.1 reference, including effects, targets, scenes, sequences, inputs, examples, export defaults and limits.
