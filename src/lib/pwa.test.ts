import { describe, it, expect } from "vitest";
import { refuseOffline } from "./pwa";
describe("Keamanan PWA", () => {
  it("tidak mendaftar pada pratinjau", () =>
    expect(
      refuseOffline(
        "id-preview--b6be5c5d-5b75-461e-9593-8e02fb2865cd.lovable.app",
        true,
        false,
        false,
      ),
    ).toBe(true));
  it("tidak mendaftar saat pengembangan", () =>
    expect(refuseOffline("localhost", false, false, false)).toBe(true));
  it("domain terbit mendukung offline", () =>
    expect(refuseOffline("petualangan.example.com", true, false, false)).toBe(false));
  it("iframe tidak mendaftar", () =>
    expect(refuseOffline("game.example.com", true, true, false)).toBe(true));
  it("sw off menonaktifkan pendaftaran", () =>
    expect(refuseOffline("game.example.com", true, false, true)).toBe(true));
});
