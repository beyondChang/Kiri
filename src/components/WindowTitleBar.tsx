import { useCallback, useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Minus, Square, X } from "lucide-react";
import { t } from "../i18n";
import "./window-title-bar.css";

type Maximized = boolean | null;

export function WindowTitleBar() {
  const [maximized, setMaximized] = useState<Maximized>(null);

  useEffect(() => {
    let active = true;
    const appWindow = getCurrentWindow();
    const sync = () => {
      void appWindow.isMaximized().then((value) => {
        if (active) setMaximized(value);
      }).catch(() => {});
    };
    sync();
    const unlisteners = [
      appWindow.onResized(sync),
      appWindow.onMoved(sync),
    ];
    return () => {
      active = false;
      void Promise.all(unlisteners).then((listeners) => {
        listeners.forEach((unlisten) => unlisten());
      });
    };
  }, []);

  const startDrag = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
    void getCurrentWindow().startDragging().catch(() => {});
  }, []);

  const toggleMaximize = useCallback(() => {
    const appWindow = getCurrentWindow();
    void appWindow.toggleMaximize().then(() => appWindow.isMaximized()).then((value) => {
      setMaximized(value);
    }).catch(() => {});
  }, []);

  const minimize = useCallback(() => {
    void getCurrentWindow().minimize().catch(() => {});
  }, []);

  // The library window's close event is handled natively: it hides and
  // preserves the resident window instead of destroying it.
  const close = useCallback(() => {
    void getCurrentWindow().close().catch(() => {});
  }, []);

  const doubleClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    toggleMaximize();
  }, [toggleMaximize]);

  const restoreLabel = t("Restore");

  return (
    <div
      className="kiri-window-titlebar"
      data-tauri-drag-region
      onPointerDown={startDrag}
      onDoubleClick={doubleClick}
    >
      <div className="kiri-window-titlebar__identity" aria-hidden="true">
        <span className="kiri-window-titlebar__traffic-dot kiri-window-titlebar__traffic-dot--close" />
        <span className="kiri-window-titlebar__traffic-dot kiri-window-titlebar__traffic-dot--minimize" />
        <span className="kiri-window-titlebar__traffic-dot kiri-window-titlebar__traffic-dot--maximize" />
      </div>
      <div className="kiri-window-titlebar__spacer" />
      <div className="kiri-window-titlebar__controls">
        <button type="button" className="kiri-window-titlebar__control" aria-label={t("Minimize")} title={t("Minimize")} onClick={minimize} data-tauri-drag-region-ignore>
          <Minus size={14} strokeWidth={1.6} />
        </button>
        <button type="button" className="kiri-window-titlebar__control" aria-label={maximized ? restoreLabel : t("Maximize")} title={maximized ? restoreLabel : t("Maximize")} onClick={toggleMaximize} data-tauri-drag-region-ignore>
          <Square size={12} strokeWidth={1.6} />
        </button>
        <button type="button" className="kiri-window-titlebar__control kiri-window-titlebar__control--close" aria-label={t("Close")} title={t("Close")} onClick={close} data-tauri-drag-region-ignore>
          <X size={14} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
