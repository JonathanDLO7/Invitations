const youtubeHosts = ["youtube.com", "youtu.be", "youtube-nocookie.com"] as const;

export function isYouTubeUrl(url: string | null | undefined): boolean {
  if (!url) return false;

  try {
    const hostname = new URL(url).hostname.toLowerCase();

    return youtubeHosts.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`),
    );
  } catch {
    return false;
  }
}
