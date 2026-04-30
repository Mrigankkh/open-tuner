# Contributing to Open Tuner

Thanks for taking the time to contribute. Every improvement — no matter how small — helps keep this tuner free and useful for guitarists everywhere.

---

## Ways to Contribute

- **Bug reports** — something not working? Open an issue with steps to reproduce
- **Feature requests** — missing a tuning preset, a UI option, or a whole new mode? Open an issue and describe what you need
- **Code** — bug fixes, new features, refactors, performance improvements
- **Testing** — try the app on a device or configuration not covered yet and report what you find
- **Documentation** — improve the README, add inline comments, fix typos

---

## Before You Start

For anything beyond a small bug fix, open an issue first. It prevents duplicate work and lets us align on the approach before you spend time writing code.

---

## Development Setup

```bash
git clone https://github.com/Mrigankkh/open-tuner.git
cd tuner
npm install
npx expo start
```

You'll need a physical device or simulator to test audio — the microphone does not work in a browser.

### Useful commands

```bash
npx expo start --ios       # iOS simulator
npx expo start --android   # Android emulator
npx tsc --noEmit           # Type-check without building
```

---

## Pull Request Guidelines

1. **Fork** the repo and create a branch from `main`
2. **Name your branch** descriptively: `fix/needle-jump`, `feat/bass-tunings`, `chore/update-deps`
3. **Keep PRs focused** — one logical change per PR makes review faster
4. **Type-check** before opening: `npx tsc --noEmit` should produce no errors
5. **Test on a real device** if your change touches audio or the microphone
6. **Describe what and why** in the PR description — what changed, and the reason behind it

---

## Adding a Preset Tuning

Preset tunings live in [constants/tunings.ts](constants/tunings.ts). Adding one is straightforward:

```ts
{
  id: 'open-d',           // unique kebab-case string
  name: 'Open D (DADf#Ad)', // human-readable label shown in the picker
  strings: [
    { note: 'D', octave: 2 },  // string 6 (lowest)
    { note: 'A', octave: 2 },  // string 5
    { note: 'D', octave: 3 },  // string 4
    { note: 'F#', octave: 3 }, // string 3
    { note: 'A', octave: 3 },  // string 2
    { note: 'D', octave: 4 },  // string 1 (highest)
  ],
},
```

Strings are ordered from lowest (index 0, string 6) to highest (index 5, string 1). The `note` field must be a valid `NoteName` from [utils/noteUtils.ts](utils/noteUtils.ts).

---

## Code Style

- TypeScript everywhere — no `any` unless there is a genuinely unavoidable reason
- Functional components with hooks only
- Keep components focused; logic belongs in hooks, not in render functions
- No comments explaining *what* code does — only add a comment if the *why* is non-obvious
- Default exports for components, named exports for everything else

---

## Reporting Bugs

Open a GitHub issue and include:

- Device / OS version (e.g. iPhone 14, iOS 17.4)
- Expo SDK version (see `package.json`)
- Steps to reproduce
- Expected vs. actual behaviour
- A screenshot or screen recording if relevant

---

## Code of Conduct

Be respectful. This project is for guitarists of all skill levels and developers of all backgrounds. Harassment, gatekeeping, or dismissive behaviour toward contributors won't be tolerated.

---

## License

By contributing, you agree that your contributions will be licensed under the same [MIT License](LICENSE) that covers the project.
