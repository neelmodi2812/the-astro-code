/** Only a path on this site may be used as a redirect target, never another host. */
export function safeRedirect(target, fallback) {
  return target && /^\/(?![/\\])/.test(target) ? target : fallback
}
