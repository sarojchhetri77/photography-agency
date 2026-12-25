import { useRef } from "react";

/**
 * Sends the keyboard back to whatever opened a dialog. Radix only does this for dialogs with
 * their own trigger; ones opened from state would drop focus to the top of the page.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);

  return {
    onOpenAutoFocus: () => {
      const active = document.activeElement as HTMLElement | null;
      // A menu closes behind the dialog it opens, so remember the button that opened the menu.
      const menu = active?.closest("[role=menu]");
      opener.current = menu ? document.getElementById(menu.getAttribute("aria-labelledby") ?? "") : active;
    },
    onCloseAutoFocus: (event: Event) => {
      if (!opener.current?.isConnected || opener.current === document.body) return;
      event.preventDefault();
      opener.current.focus({ preventScroll: true });
    },
  };
}
