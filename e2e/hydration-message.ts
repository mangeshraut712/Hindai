export function isHydrationMessage(text: string): boolean {
  return /hydrat|did not match|server[- ]rendered HTML|React error #418\b/i.test(text);
}
