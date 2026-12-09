/** Client side of the first-visit fast path (see lib/boot.ts). All calls are no-ops when the boot layer is not there. */
type BootWindow = Window & { __boot?: { id: string; lesson?: Promise<unknown> }; __bootRemove?: () => void; __bootGo?: string };

function bootWindow(): BootWindow | null {
  return typeof window === "undefined" ? null : (window as BootWindow);
}

export function removeBootLayer() {
  bootWindow()?.__bootRemove?.();
}

/** A tap made on the boot layer before the app was ready (path without the base), taken once. */
export function takeBootTap(): string | null {
  const w = bootWindow();
  const href = w?.__bootGo ?? null;
  if (w) w.__bootGo = undefined;
  return href;
}

/** The boot script already asked for this topic's JSON: reuse that request. */
export function bootLessonRequest(id: string): Promise<unknown> | null {
  const boot = bootWindow()?.__boot;
  return boot && boot.id === id && boot.lesson ? boot.lesson : null;
}
