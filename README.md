# MacPalm Pro

[![Two taps. Your rules.](images/cover-en.jpg)](https://okandemirel.github.io/macpalm-pro/)

Tap the metal on either side of your MacBook’s trackpad to run a shortcut. Pick the side, the timing and the action. A double tap on the left can switch desktops. Two on the right can open Notes and Calendar in sequence.

[Try the interactive demo](https://okandemirel.github.io/macpalm-pro/) · [Download for Mac](https://github.com/okandemirel/macpalm-pro/releases/latest/download/MacPalm-Pro.zip) · [Setup and privacy](https://okandemirel.github.io/macpalm-pro/guide.html) · [Türkçe](https://okandemirel.github.io/macpalm-pro/tr.html)

Try the orange and blue targets in the browser, or press **F** or **J** twice. Select a different action, play back your rhythm and turn on tap sounds if you like. The demo simulates gestures without reading your sensors or running commands.

## Before you start

- You need a compatible Apple silicon MacBook running macOS 14 or later. Sensor availability can vary. Tested on a MacBook Pro with M1 Pro.
- The 14-day trial starts at first launch. No card is required. This preview has no purchase option. When the trial ends, gestures can still be previewed. Real actions require a licensed build.
- Open Live Signal and calibrate both sides on the surface where you normally work. Keep real actions off while testing recognition. Start with two light taps on one side.
- Choose a preset or create a gesture, select an action, then enable execution. Some actions require Accessibility permission. Motion processing runs locally without microphone access. Trackpad edge gestures are experimental.

## Install

Unzip the [signed and notarized release](https://github.com/okandemirel/macpalm-pro/releases) and move MacPalm Pro to Applications. You can also use this repository as a Homebrew tap.

```sh
brew tap okandemirel/macpalm-pro https://github.com/okandemirel/macpalm-pro.git
# If your Homebrew requires trust, review Casks/macpalm-pro.rb first.
brew trust --cask okandemirel/macpalm-pro/macpalm-pro
brew install --cask okandemirel/macpalm-pro/macpalm-pro
```

## Support and press

[Get the press kit](https://github.com/okandemirel/macpalm-pro/releases/latest/download/MacPalm-Pro-Press.zip) · [Watch the 25-second tour](https://okandemirel.github.io/macpalm-pro/media/en-tour.mp4)

Contact [macpalmpro@tikistudios.io](mailto:macpalmpro@tikistudios.io) with your model, macOS version and the gesture you tried. Keep license keys and personal profiles private.

This repository contains the public site, downloads, update feed and cask. MacPalm Pro is proprietary software.
