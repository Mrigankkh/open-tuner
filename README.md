# Open Tuner — Free, Open Source Guitar Tuner

**A guitar tuner that belongs to everyone. No subscriptions. No ads. No paywalls. Ever.**

---

## Why This Exists

Every guitarist knows the frustration: you pick up your phone to tune before a gig or a jam session, and the app that used to be free now wants a monthly subscription just to hear if your B string is sharp. Tuning your instrument is a fundamental, basic need — it should never cost money.

Open Tuner is a free and open source guitar tuner built with React Native and Expo. The code is public, the app is free, and it always will be. Fork it, improve it, run it yourself, or just use it. No account required.

---

## Features

- **Real-time pitch detection** — microphone-based tuning powered by the [pitchy](https://github.com/ianprime0509/pitchy) library
- **Auto string detection** — automatically identifies which string you're playing
- **Tuning needle** — smooth, averaged needle display so readings don't jump around
- **Multiple preset tunings** — Standard (EADGBe), Drop D, Open G, DADGAD
- **Custom tunings** — create and save your own tunings, persisted locally on device
- **Manual string lock** — tap a string to lock the tuner to it, tap again to unlock
- **Works offline** — no network connection needed, ever
- **Dark UI** — easy on the eyes in low-light environments

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- A physical device or simulator running iOS or Android

### Running Locally

```bash
git clone https://github.com/Mrigankkh/open-tuner.git
cd tuner
npm install
npx expo start
```

Then scan the QR code with the Expo Go app on your phone, or press `i` for iOS simulator / `a` for Android emulator.

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React Native + Expo ~54 |
| Pitch detection | pitchy ^4 |
| Audio | expo-av |
| Persistent storage | @react-native-async-storage/async-storage |
| Vector graphics | react-native-svg |
| Language | TypeScript |

---

## Project Structure

```
tuner/
├── App.tsx                  # Root component, main app state
├── components/
│   ├── TuningNeedle.tsx     # SVG needle display
│   ├── FretboardSelector.tsx# String buttons
│   ├── TuningSelector.tsx   # Preset/custom tuning picker
│   └── CustomTuningModal.tsx# Modal for creating custom tunings
├── hooks/
│   ├── usePitchDetector.ts  # Microphone + pitch detection
│   ├── useAutoStringDetect.ts # Closest-string matching logic
│   └── useCustomTunings.ts  # AsyncStorage persistence
├── constants/
│   └── tunings.ts           # Preset tuning definitions
└── utils/
    └── noteUtils.ts         # Note/frequency/cents math
```

---

## Open Source

Open Tuner is licensed under the **MIT License** — see [LICENSE](LICENSE) for details. You are free to use, copy, modify, and distribute this software for any purpose.

This project exists because useful tools should be accessible to everyone, regardless of whether they can afford a subscription. If you find it useful, the best way to say thanks is to contribute back — a bug fix, a new tuning preset, a UI improvement, or just telling another guitarist about it.

---

## Contributing

Contributions are welcome and encouraged. See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

---

## Roadmap / Ideas

- [ ] Chromatic tuner mode (any note, not just guitar strings)
- [ ] Bass guitar support (4 and 5 string)
- [ ] 7-string and 8-string guitar support
- [ ] Ukulele and other string instruments
- [ ] Cents offset display (e.g. "+12 cents")
- [ ] Reference tone playback
- [ ] A440 / A432 concert pitch selection
- [ ] Accessibility improvements (screen reader support, high-contrast mode)

Have an idea not listed here? Open an issue and let's talk about it.
