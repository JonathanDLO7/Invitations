import { createHmac, timingSafeEqual } from "node:crypto";
import QRCode from "qrcode";

const PAYLOAD_PREFIX = "guest";

function getSecret() {
  const secret = process.env.QR_SIGNING_SECRET;
  if (!secret) {
    throw new Error("Falta QR_SIGNING_SECRET en el entorno.");
  }
  return secret;
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function signGuestQr(guestId: string) {
  const payload = `${PAYLOAD_PREFIX}:${guestId}`;
  return `${payload}:${sign(payload)}`;
}

export function verifyGuestQr(value: string): { guestId: string } | null {
  const parts = value.split(":");
  if (parts.length !== 3 || parts[0] !== PAYLOAD_PREFIX) {
    return null;
  }

  const [, guestId, signature] = parts;
  const expected = sign(`${PAYLOAD_PREFIX}:${guestId}`);
  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (receivedBuffer.length !== expectedBuffer.length) {
    return null;
  }

  return timingSafeEqual(receivedBuffer, expectedBuffer) ? { guestId } : null;
}

export async function generateGuestQrDataUrl(guestId: string) {
  return QRCode.toDataURL(signGuestQr(guestId), {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 360,
    color: {
      dark: "#3a2d24",
      light: "#fffdf8",
    },
  });
}
