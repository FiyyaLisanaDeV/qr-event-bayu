export function createQrTokenPrefix(eventSlug: string) {
  return `EVT-${eventSlug.toUpperCase()}`;
}

export function createGuestQrToken(eventSlug: string) {
  const prefix = createQrTokenPrefix(eventSlug);
  const random = crypto.randomUUID().replaceAll("-", "").slice(0, 12);

  return `${prefix}-GST-${random.toUpperCase()}`;
}
