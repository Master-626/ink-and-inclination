import { useEffect, useId, useRef, useState } from "react";
import { LOCALE_LABELS, LOCALES, type Locale } from "../locale";

export function LanguagePicker(props: {
  label: string;
  value: Locale;
  testId: string;
  compact?: boolean;
  onChange: (locale: Locale) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lang-picker" ref={root}>
      <span className={props.compact ? "sr-only" : "lang-picker-label"} id={`${listId}-label`}>{props.label}</span>
      <button
        type="button"
        className="ghost"
        data-testid={props.testId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${listId}-label`}
        onClick={() => setOpen((value) => !value)}
      >
        {LOCALE_LABELS[props.value]}
      </button>
      {open ? (
        <ul className="lang-menu" role="listbox" id={listId} aria-labelledby={`${listId}-label`} data-testid={`${props.testId}-menu`}>
          {LOCALES.map((locale) => (
            <li key={locale}>
              <button
                type="button"
                role="option"
                aria-selected={locale === props.value}
                onClick={() => {
                  props.onChange(locale);
                  setOpen(false);
                }}
              >
                {LOCALE_LABELS[locale]}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
