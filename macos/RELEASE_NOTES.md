# Svid 2.4.8 - macOS Preview 1

- Removed the fixed Hellas News / Δήμος Δάφνης-Υμηττού shortcut from Live.
  Select a broadcast by pasting its URL in the source field.

## Included from 2.4.7

- Added downloading embedded Glomex videos from article URLs on any publisher's
  site, including Proto Thema. Failed page downloads automatically try the player.
- Added support for current and versioned direct Glomex player links.
- Fixed MP4 format selection for HLS players whose separate AAC audio is labelled
  as MP4 instead of M4A.

## Included from 2.4.6

- Fixed live logs jumping to the top on refresh. The same log stays in place,
  follows new lines when at the bottom, and preserves manual scrolling.
- Fixed Diavlos recordings failing in the Mac FFmpeg with
  `SSL routines::certificate verify failed`. Live playlists, segments and keys
  now use native HTTPS certificate validation; FFmpeg reads from a local relay.
- FFmpeg errors now appear directly in Jobs logs as well as the session log file.
- Added a delay before reconnecting after a failed capture.

## Included from 2.4.5

- Added Clear Job for finished jobs without deleting their media files.
- Live recording dates and times have separate fields and an hours/minutes
  picker, including on macOS.
- Live source checks use native HTTPS certificate validation and report actual
  connection errors instead of treating them as an offline stream.
- Diavlos conferences use the actual broadcast URL from the public conference
  API instead of the introductory video or offline placeholder.
- Offline Diavlos conferences stay on standby and retry the live source.
- Shortened Unicode download filenames while retaining the video ID, fixing
  Facebook downloads that failed with `File name too long`.
- Added detection of public media URLs in Alpha's Kwik player for news pages
  that yt-dlp could not extract directly.
- Svid opens in its own window instead of a browser tab.
- The window uses the Mac's built-in WebKit. Native window support is bundled
  with the app; no extra installation is needed.
- Added a Mac menu with editing commands and Quit Svid.
- File drops pass the original paths to Cut, Convert, and Subtitles.
- Closing the window saves live recordings before exiting. Other running jobs
  must finish before quitting.
- Signed the complete app bundle and its native library with ad-hoc signatures.

## Install

Requires macOS 14 or newer on Apple Silicon (M1 or newer).

1. Quit the previous Svid version from Settings before replacing it.
2. Extract `Svid-macOS-arm64.zip` and move `Svid.app` to Applications.
3. Double-click `Svid.app`.

Settings and downloaded tools are kept separately from the app and are retained.
Media tools are prepared automatically when needed.

This preview is cross-compiled on Windows. Build, package signature checks,
and isolated window lifecycle tests passed; the native window still needs
verification on an actual Mac. No user media jobs were run for these checks.

The app has no Apple Developer ID signature or notarization. If macOS blocks
opening it, see `START-HERE.txt` in the ZIP and System Settings > Privacy & Security.
