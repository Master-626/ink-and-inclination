import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { t } from "../src/i18n";
import { LOCALES, type Locale } from "../src/locale";
import { defaultSettings } from "../src/storage/settings";
import { TitleScreen } from "../src/ui/TitleScreen";

function renderTitle(lang: Locale, onContinue: (() => void) | null): string {
  return renderToStaticMarkup(createElement(TitleScreen, {
    settings: { ...defaultSettings(), uiLang: lang },
    onSettings: vi.fn(),
    onPreview: vi.fn(),
    onBegin: vi.fn(),
    onOpenSettings: vi.fn(),
    onContinue,
  }));
}

function button(markup: string, testId: string): string | undefined {
  return markup.match(new RegExp(`<button\\b(?=[^>]*data-testid="${testId}")[^>]*>.*?</button>`, "s"))?.[0];
}

describe("Continue on the title screen", () => {
  it("offers the existing new-story actions without Continue when there is no saved story", () => {
    const markup = renderTitle("en", null);

    expect(button(markup, "continue")).toBeUndefined();
    expect(button(markup, "preview")).toContain(t("en", "tryPreview"));
    expect(button(markup, "begin")).toContain(t("en", "begin"));
  });

  it.each(LOCALES)("offers a localized Continue action in %s without starting it on render", (lang) => {
    const onContinue = vi.fn();
    const markup = renderTitle(lang, onContinue);
    const resume = button(markup, "continue");

    expect(resume).toContain('type="button"');
    expect(resume).toContain(t(lang, "continueStory"));
    expect(resume).not.toContain("disabled");
    expect(button(markup, "preview")).toContain(t(lang, "tryPreview"));
    expect(button(markup, "begin")).toContain(t(lang, "begin"));
    expect(onContinue).not.toHaveBeenCalled();
  });
});
