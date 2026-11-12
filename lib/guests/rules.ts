export function passesAvailable(passesGranted: number, passesConfirmed: number) {
  return Math.max(passesGranted - passesConfirmed, 0);
}

export function isDeadlinePassed(deadline: string, now = new Date()) {
  return now.getTime() > new Date(deadline).getTime();
}

export function isValidPassSelection(passes: number, passesGranted: number, intent: "confirmed" | "declined") {
  if (!Number.isInteger(passes)) return false;
  if (intent === "declined") return passes === 0;
  return passes >= 1 && passes <= passesGranted;
}
