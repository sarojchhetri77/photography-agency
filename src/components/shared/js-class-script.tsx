/**
 * Adds `.js` to <html> before first paint so CSS can hold hero elements at
 * their pre-animation state only when JavaScript will actually run.
 * Pair with suppressHydrationWarning on <html>.
 */
export function JsClassScript() {
  return (
    <script
      // Static string, no user input.
      dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
    />
  );
}
