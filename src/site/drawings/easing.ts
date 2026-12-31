/** From 0 to 1 with a soft start and a soft end. */
export function ease(share: number) {
  const at = Math.min(1, Math.max(0, share));
  return at * at * (3 - 2 * at);
}
