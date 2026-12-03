import { afterEach, describe, expect, it, vi } from "vitest";
import { countEvent, goatcounterCode, goatcounterScript } from "@/lib/analytics";

// Visitor counting with GoatCounter (D-27): off until the site has an account code, then page views and two events.
describe("goatcounterCode", () => {
  it("is null with no code, so nothing is counted and no script loads", () => {
    expect(goatcounterCode({})).toBeNull();
    expect(goatcounterCode({ NEXT_PUBLIC_GOATCOUNTER_CODE: "" })).toBeNull();
  });
  it("takes a GoatCounter site code", () => {
    expect(goatcounterCode({ NEXT_PUBLIC_GOATCOUNTER_CODE: "probuilds" })).toBe("probuilds");
  });
  it("refuses anything that isn't a plain code, so the setting can't point the script elsewhere", () => {
    for (const bad of ["evil.com/x", "Pro Builds", "a\"b", "https://probuilds.goatcounter.com"]) {
      expect(goatcounterCode({ NEXT_PUBLIC_GOATCOUNTER_CODE: bad })).toBeNull();
    }
  });
});

describe("goatcounterScript", () => {
  it("sends counts to the site's own GoatCounter address", () => {
    expect(goatcounterScript("probuilds")).toEqual({ src: "https://gc.zgo.at/count.js", endpoint: "https://probuilds.goatcounter.com/count" });
  });
});

describe("countEvent", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("counts a named event when the script has loaded", () => {
    const count = vi.fn();
    vi.stubGlobal("window", { goatcounter: { count } });
    countEvent("recipe-finished/neymar-jr-mohawk");
    expect(count).toHaveBeenCalledWith({ path: "recipe-finished/neymar-jr-mohawk", title: "recipe-finished/neymar-jr-mohawk", event: true });
  });
  it("does nothing when counting is off or blocked", () => {
    vi.stubGlobal("window", {});
    expect(() => countEvent("face-to-build/adriano")).not.toThrow();
  });
});
