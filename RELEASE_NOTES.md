# Svid v2.4.8

- Removed the fixed Hellas News / Δήμος Δάφνης-Υμηττού shortcut from Live.
  Paste the live URL in the source field to select a broadcast.

## Included From 2.4.7

- Download Glomex videos embedded in articles from any publisher, including
  lazy-loaded players that yt-dlp cannot detect from the article URL directly.
- Inspect the page for a player when the regular download fails, preserving the
  fast path for working downloads without restricting publisher domains.
- Accept both current and versioned Glomex player links, preserving each video's
  playlist and publisher IDs.
- Keep separate AAC audio in MP4 downloads when an HLS player labels its audio
  format as MP4 instead of M4A.

## Included From 2.4.6

- Keep log elements and scroll positions stable while jobs update. New lines
  follow the bottom only while the user is already there.
- Use verified native HTTPS requests for macOS live media, avoiding FFmpeg's
  separate OpenSSL certificate store rejecting working Diavlos streams.
- Show capture errors in the app and wait before reconnecting to a failed stream.

## Included From 2.4.5

- Added Clear Job for finished, failed and cancelled jobs. Only the list entry
  is removed; downloaded files, recordings and recoverable parts are kept.
- Separated live recording dates and times, with an hours/minutes picker on
  Windows and macOS.

## Included From 2.4.4

Svid is a Windows app for downloading videos, cutting clips, converting media,
and creating subtitles from a corrected text file.

## What's New

- Live source checks use the operating system's HTTPS certificate validation.
  Certificate verification remains enabled; connection errors are shown in logs
  instead of reporting the stream as offline.
- Diavlos metadata requests use the canonical `diavlos.grnet.gr` API host.
- Diavlos conference recording reads the actual broadcast URL from the public
  conference API, avoiding the introductory video and offline placeholder.
- Offline Diavlos conferences stay on standby and retry their live source.

## Download Fixes

- Shortened download filenames while retaining Unicode titles and the video ID,
  fixing Facebook downloads that failed with `File name too long`.
- Added detection of public media URLs in Alpha's Kwik player, including the
  news page that previously failed with `Unsupported URL`.

## Previous Changes

- Added `Open Folder` beside `done` for each completed job. It opens that
  job's destination, even after output settings have changed.
- Added an output folder and folder picker to Cut, Convert, and Subtitles,
  with a `Same as input folder` checkbox.
- Added a per-download destination directory.
- Cut, conversion, and subtitle filenames now include a date-time stamp with
  milliseconds.
- Includes the updated macOS Apple Silicon preview ZIP. The Mac build is
  cross-compiled, not yet verified on a physical Mac, and ad-hoc signed without
  Apple Developer ID signing or notarization.

## Live Recording

- Integrated Diavlos live capture and Hellas News/Castr live recording.
- Added a Live tab with date/time scheduling, offline standby, optional stop
  date/time, MP4/TS output and Stop & Save controls in Jobs.
- Added a shortcut for the Hellas News Δήμος Δάφνης-Υμηττού channel.
- Saved waiting schedules resume when Svid reopens. Keep Svid open and the PC
  awake for recording at the scheduled time.
- Closing Svid gracefully saves active recordings and retains pending schedules.
- Live recordings keep recoverable TS parts and FFmpeg diagnostics in their
  own folders. If MP4 remux fails, the joined TS is retained instead.
- Added a configurable Live folder, defaulting to
  `%USERPROFILE%\Videos\Svid\live`.
- Live capture prepares Python/Playwright automatically on first use and
  discovers the stream from the current page and embedded player.

## Previous improvements

- Improved UI/backend error reporting so failed job requests show the real
  error instead of a generic `Request failed` message.
- Changed SRT subtitle length handling so Svid aligns the original TXT first,
  then splits the final SRT into the selected number of words per subtitle.
  This avoids overloading alignment with hundreds of very short script lines.
- Reduced subtitle alignment memory pressure by limiting Python numeric library
  threads during alignment.
- Added a clear out-of-memory message when subtitle alignment fails because the
  Whisper/NumPy stack cannot allocate enough memory.
- Fixed access to video/audio/text files on network shares such as
  `\\server\share\file.mp4`.
- Added subtitle alignment from video/audio plus a corrected TXT script.
- Added subtitle output folders under `%USERPROFILE%\Videos\Svid\subtitles`.
- Added `SRT` output for normal subtitles.
- Added `ASS word highlight` output for word-by-word highlighted subtitles.
- Added ASS subtitle controls for font size, active word color, and passed
  words color.
- Added subtitle length control from 1 to 20 words per subtitle, plus an option
  to keep the original text lines.
- Subtitle files now include a date-time stamp in the filename, so repeated runs
  do not overwrite older subtitle files.
- Added app version display in the Svid window header.

## Also Included

- Download videos as MP4, MKV, MP3, or original format.
- Cut videos by choosing start and end times.
- Convert local files with quality presets.
- Drag and drop local video files into Cut and Convert.
- Separate output folders for downloads, cuts, converts, and subtitles.
- Check for Svid updates from Settings and run the installer.
- Settings for update check frequency per item.
- Installer with selectable install path, Start Menu/Desktop shortcuts, and
  Windows uninstall.

## Default Folders

- Downloads: `%USERPROFILE%\Downloads`
- Cuts: `%USERPROFILE%\Videos\Svid\cuts`
- Converts: `%USERPROFILE%\Videos\Svid\converts`
- Subtitles: `%USERPROFILE%\Videos\Svid\subtitles`

## Files

- `Svid-Setup.exe`: installer.
- `Svid.exe`: portable app.
- `Svid-macOS-arm64.zip`: macOS 14+ Apple Silicon preview (M1 or newer).
