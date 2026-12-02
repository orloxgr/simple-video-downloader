import { type DefaultTreeAdapterMap, parse } from "npm:parse5@8.0.0";

// Leave room for separate format IDs, fragment/part suffixes and Unicode normalization.
export const DOWNLOAD_OUTPUT_TEMPLATE = "%(title).100B [%(id).40B].%(ext)s";

// Some HLS players label their AAC audio as MP4 rather than M4A.
export const MP4_DOWNLOAD_FORMAT =
  "bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo[ext=mp4]+bestaudio[ext=mp4]/best[ext=mp4]/best";

export const WEB_USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";

type DownloadSource = { url: string; referer?: string };

function isAlphaPage(url: URL): boolean {
  return ["http:", "https:"].includes(url.protocol) &&
    ["alphatv.gr", "www.alphatv.gr"].includes(url.hostname) &&
    !/\.(?:mp4|m3u8|mpd)$/i.test(url.pathname);
}

function glomexEmbedSource(
  source: string,
  referer?: string,
): DownloadSource | undefined {
  let embed: URL;
  try {
    embed = new URL(source, referer);
  } catch {
    return;
  }
  if (
    !["http:", "https:"].includes(embed.protocol) ||
    embed.hostname !== "player.glomex.com" ||
    !/^\/integration\/[^/]+\/(?:integration|iframe-player)\.html$/.test(
      embed.pathname,
    )
  ) return;
  const playlist = embed.searchParams.get("playlistId");
  const integration = embed.searchParams.get("integrationId");
  if (!playlist || !integration) return;
  // yt-dlp recognizes iframe-player.html, while newer article embeds use integration.html.
  const player = new URL(
    "https://player.glomex.com/integration/1/iframe-player.html",
  );
  player.searchParams.set("playlistId", playlist);
  player.searchParams.set("integrationId", integration);
  return referer ? { url: player.href, referer } : { url: player.href };
}

export function glomexPlayerSource(
  html: string,
  pageUrl: string,
): DownloadSource | undefined {
  const pending: DefaultTreeAdapterMap["node"][] = [parse(html)];
  while (pending.length) {
    const node = pending.pop()!;
    if ("attrs" in node) {
      const integration = node.attrs.find((attr) =>
        attr.name === "data-integration-id"
      )?.value;
      const playlist = node.attrs.find((attr) =>
        attr.name === "data-playlist-id"
      )?.value;
      if (integration && playlist) {
        const query = new URLSearchParams({
          playlistId: playlist,
          integrationId: integration,
        });
        return glomexEmbedSource(
          `https://player.glomex.com/integration/1/iframe-player.html?${query}`,
          pageUrl,
        );
      }
    }
    if ("tagName" in node && node.tagName === "iframe") {
      for (const name of ["data-src", "src"]) {
        const source = node.attrs.find((attr) => attr.name === name)?.value;
        if (source) {
          const player = glomexEmbedSource(source, pageUrl);
          if (player) return player;
        }
      }
    }
    if ("childNodes" in node) pending.push(...node.childNodes.toReversed());
  }
}

export function alphaPlayerSource(
  html: string,
  pageUrl: string,
): DownloadSource | undefined {
  const page = new URL(pageUrl);
  if (!isAlphaPage(page)) return;
  const pending: DefaultTreeAdapterMap["node"][] = [parse(html)];
  while (pending.length) {
    const node = pending.pop()!;
    if ("attrs" in node) {
      const classes = node.attrs.find((attr) =>
        attr.name === "class"
      )?.value.split(/\s+/) ?? [];
      const source = node.attrs.find((attr) => attr.name === "data-video-url")
        ?.value.trim();
      if (source && classes.includes("kwik-player")) {
        try {
          const media = new URL(source, page);
          if (
            ["http:", "https:"].includes(media.protocol) && !media.username &&
            !media.password
          ) {
            return { url: media.href, referer: page.href };
          }
        } catch {
          /* Ignore malformed sources and continue looking for a player. */
        }
      }
    }
    if ("childNodes" in node) pending.push(...node.childNodes.toReversed());
  }
}

export async function resolveDownloadSource(
  target: string,
  options: {
    fetchPage?: typeof fetch;
    log?: (line: string) => void;
    scanPage?: boolean;
  } = {},
): Promise<DownloadSource> {
  const original = { url: target };
  let page: URL;
  try {
    page = new URL(target);
  } catch {
    return original;
  }
  const directPlayer = glomexEmbedSource(page.href);
  if (directPlayer) return directPlayer;
  if (!isAlphaPage(page) && !options.scanPage) return original;
  if (
    !["http:", "https:"].includes(page.protocol) ||
    /\.(?:mp4|m3u8|mpd|mkv|webm|mp3)$/i.test(page.pathname)
  ) return original;

  const log = options.log ?? (() => {});
  log("Checking the page for an embedded video player...");
  try {
    const response = await (options.fetchPage ?? fetch)(page.href, {
      headers: { "User-Agent": WEB_USER_AGENT },
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`HTTP ${response.status}`);
    }
    const contentType = response.headers.get("content-type");
    if (
      contentType && !/^(?:text\/|application\/xhtml\+xml)/i.test(contentType)
    ) {
      await response.body?.cancel();
      return original;
    }
    const html = await response.text();
    const pageUrl = response.url || page.href;
    const source = alphaPlayerSource(html, pageUrl) ??
      glomexPlayerSource(html, pageUrl);
    if (source) {
      log("Found the embedded video's source.");
      return source;
    }
    log(
      "No supported embedded player was found. Trying the page with yt-dlp.",
    );
  } catch (error) {
    log(
      `Could not read the embedded player: ${
        error instanceof Error ? error.message : String(error)
      }. Trying the page with yt-dlp.`,
    );
  }
  return original;
}

export async function downloadWithEmbeddedFallback(
  target: string,
  download: (source: DownloadSource) => Promise<number>,
  options: { fetchPage?: typeof fetch; log?: (line: string) => void } = {},
): Promise<number> {
  const source = await resolveDownloadSource(target, options);
  const code = await download(source);
  if (code === 0 || source.url !== target) return code;
  // Only inspect other pages when the regular download failed. Any publisher
  // can embed Glomex; identify the player from its HTML, not the page's domain.
  const embedded = await resolveDownloadSource(target, {
    ...options,
    scanPage: true,
  });
  return embedded.url !== target ? await download(embedded) : code;
}
