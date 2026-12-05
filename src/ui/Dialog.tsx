import { useEffect, useRef, type ReactNode } from "react";

export function Dialog(props: { title: string; closeLabel: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(props.onClose);
  closeRef.current = props.onClose;

  useEffect(() => {
    const node = panel.current?.querySelector<HTMLElement>("button, input, select, textarea");
    node?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="overlay" onMouseDown={() => closeRef.current()}>
      <div
        className="dialog stack"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        ref={panel}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-head">
          <h2 id="dialog-title">{props.title}</h2>
          <button type="button" className="ghost" onClick={() => closeRef.current()} aria-label={props.closeLabel}>
            {props.closeLabel}
          </button>
        </div>
        {props.children}
      </div>
    </div>
  );
}
