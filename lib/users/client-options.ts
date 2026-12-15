export type ClientOption = {
  id: string;
  name: string;
  eventCount: number;
  hasWedding: boolean;
  hasActiveEvent: boolean;
};

const demoNamePattern = /^(demo\b|demo\s*[·\-–—])/i;

export function isDemoClientName(name: string) {
  return demoNamePattern.test(name.trim());
}

export function sortClientOptions<T extends ClientOption>(clients: readonly T[]): T[] {
  return [...clients].sort((a, b) => {
    const demoDiff = Number(isDemoClientName(a.name)) - Number(isDemoClientName(b.name));
    if (demoDiff !== 0) return demoDiff;

    const weddingDiff = Number(b.hasWedding) - Number(a.hasWedding);
    if (weddingDiff !== 0) return weddingDiff;

    const activeDiff = Number(b.hasActiveEvent) - Number(a.hasActiveEvent);
    if (activeDiff !== 0) return activeDiff;

    const eventsDiff = b.eventCount - a.eventCount;
    if (eventsDiff !== 0 && !Number.isNaN(eventsDiff)) return eventsDiff;

    return a.name.localeCompare(b.name, "es");
  });
}

export function pickDefaultClientId(
  clients: readonly ClientOption[],
  linkedClientIds: readonly string[] = [],
) {
  const linked = linkedClientIds.find((id) => clients.some((client) => client.id === id));
  if (linked) return linked;

  return sortClientOptions(clients)[0]?.id ?? "";
}
