import { describe, it, expect } from "vitest";
import { languages, translate, isLanguage } from "./i18n";
describe("language selection", () => {
  it("supports exactly the five requested recognition languages", () =>
    expect(languages.map((l) => l.locale)).toEqual(["en-IN", "ta-IN", "hi-IN", "te-IN", "ml-IN"]));
  it("validates stored language selections", () => {
    expect(isLanguage("ta")).toBe(true);
    expect(isLanguage("unknown")).toBe(false);
  });
});
