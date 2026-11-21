import { describe, it, expect } from "vitest";
import { isLevelUnlocked, player, islands, shapes } from "./data";
describe("Aturan petualangan", () => {
  it("level pertama terbuka", () => expect(isLevelUnlocked(1)).toBe(true));
  it("level lain terkunci pada tahap pertama", () => {
    for (let n = 2; n <= 30; n++) expect(isLevelUnlocked(n)).toBe(false);
  });
  it("terdapat lima wilayah", () => expect(islands).toHaveLength(5));
  it("pemain contoh level 3 dengan 120 bintang dan 45 diamond", () =>
    expect([player.level, player.stars, player.diamonds]).toEqual([3, 120, 45]));
  it("misi awal satu dari tiga", () =>
    expect([player.mission, player.missionTarget]).toEqual([1, 3]));
  it("koleksi awal delapan dari 24", () =>
    expect([player.collection, player.collectionTarget]).toEqual([8, 24]));
  it("persegi memiliki empat sisi dan sudut", () =>
    expect(shapes.find((s) => s.name === "Persegi")).toMatchObject({ sides: 4, corners: 4 }));
  it("segitiga memiliki tiga sisi dan sudut", () =>
    expect(shapes.find((s) => s.name === "Segitiga")).toMatchObject({ sides: 3, corners: 3 }));
});
