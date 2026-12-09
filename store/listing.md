# Chrome Web Store listing (draft)

**Name:** Dial: Tab Volume

**Summary (132 chars max):**
Set the volume of each tab, mute any tab in one click, and see every tab that is playing sound.

**Category:** Tools (alternative: Accessibility)

**Language:** English

## Description

Dial gives every Chrome tab its own volume.

- A volume bar for the current tab, from 0 to 100%.
- Mute any tab in one click. Unmute and its volume comes back.
- Every other tab playing sound, across all windows, with its own bar and mute button.
  Click a tab's name to jump to it.
- The site's own volume slider keeps working: Dial scales the sound on top of it.
- Works with audio and video players, sound inside embedded frames, and Web Audio (games and
  web apps).
- A tab keeps its volume when you reload it or browse to another page in it.
- No "this tab is being shared" indicator: Dial doesn't capture your tabs.

Chrome's own pages and the Web Store can't be turned down by extensions; Mute still works there.

Dial has no account, no tracking and no network requests. Volumes are kept in memory only and
forgotten when a tab closes.

Like Dial? Buy me a coffee: https://ko-fi.com/K3B428Z3ZF

## Screenshots (1280x800, in store/screenshots, made by tests/store-shots.mjs)

1. The popup over a music site: the current tab at 72% and three other tabs playing sound.
2. The list of other tabs playing sound, enlarged, with a caption.
3. The current tab muted, enlarged, with a caption.

## Promo art (made by tests/store-art.mjs)

- store/icon-store-128.png (store icon)
- store/promo-small-440x280.jpg (small promo tile)

## Package

dist/dial-0.1.0.zip, made by `cd tests && node pack.mjs` (only the extension files).

## Single purpose (for the review form)

Dial lets the user set the volume of each browser tab and mute tabs, from one popup that lists
the tabs playing sound.

## Privacy policy URL

PRIVACY.md in the repo (link its GitHub page once the repo is public).
