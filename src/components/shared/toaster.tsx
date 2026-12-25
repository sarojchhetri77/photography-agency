"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster({ theme, position = "bottom-right" }: { theme: "light" | "dark"; position?: "bottom-right" | "bottom-center" }) {
  return (
    <Sonner
      theme={theme}
      position={position}
      toastOptions={{
        classNames: {
          toast: "!rounded-none !border-border !bg-popover !text-popover-foreground !font-sans !shadow-lg",
          description: "!text-muted-foreground",
        },
      }}
    />
  );
}
