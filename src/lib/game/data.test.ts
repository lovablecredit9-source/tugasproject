import { describe, it, expect } from "vitest";
import { applyResult, getLevelQuestions, isLevelUnlocked, islands, newProgress, nextPlayableLevel, playerLevel, shapes, getIsland } from "./data";

describe("Aturan petualangan", () => {
  it("pemain baru: tanpa nama, 0 bintang, 0 diamond, level 1, 0 XP", () => {
    const p = newProgress();
    expect([p.name, p.stars, p.diamonds, playerLevel(p), p.xp]).toEqual(["", 0, 0, 1, 0]);
  });
  it("pemain baru hanya membuka Level 1", () => {
    const p = newProgress();
    expect(isLevelUnlocked(p, 1)).toBe(true);
    for (let n = 2; n <= 30; n++) expect(isLevelUnlocked(p, n)).toBe(false);
  });
  it("lima pulau masing-masing 6 level berurutan 1–30", () => {
    expect(islands.map((i) => i.first)).toEqual([1, 7, 13, 19, 25]);
    expect(getIsland(6).name).toBe("Pulau Bentuk");
    expect(getIsland(30).name).toBe("Kastil Geometri");
  });
  it("menyelesaikan Level 1 membuka Level 2", () => {
    const { progress } = applyResult(newProgress(), 1, 4, 5);
    expect(isLevelUnlocked(progress, 2)).toBe(true);
    expect(nextPlayableLevel(progress)).toBe(2);
  });
  it("gagal (2 dari 5 benar) tidak membuka level dan tidak memberi hadiah", () => {
    const r = applyResult(newProgress(), 1, 2, 5);
    expect(isLevelUnlocked(r.progress, 2)).toBe(false);
    expect([r.progress.stars, r.progress.diamonds, r.progress.xp]).toEqual([0, 0, 0]);
  });
  it("nilai sempurna memberi 3 bintang, 1 diamond, 50 XP", () => {
    const { progress } = applyResult(newProgress(), 1, 5, 5);
    expect([progress.stars, progress.diamonds, progress.xp]).toEqual([3, 1, 50]);
  });
  it("mengulang level tidak menggandakan bintang dan diamond", () => {
    const once = applyResult(newProgress(), 1, 5, 5).progress;
    const twice = applyResult(once, 1, 5, 5).progress;
    expect([twice.stars, twice.diamonds]).toEqual([3, 1]);
  });
  it("mengulang dengan skor sama tidak menambah XP; skor lebih tinggi hanya menambah selisihnya", () => {
    const once = applyResult(newProgress(), 1, 3, 5).progress;
    expect(once.xp).toBe(30);
    expect(applyResult(once, 1, 3, 5).progress.xp).toBe(30);
    expect(applyResult(once, 1, 5, 5).progress.xp).toBe(50);
  });
  it("setiap level punya 5 kategori soal berbeda", () => {
    for (let n = 1; n <= 30; n++)
      expect(getLevelQuestions(n).map((q) => q.category)).toEqual(["Identifikasi", "Klasifikasi", "Ciri-ciri", "Sisi dan sudut", "Kehidupan sehari-hari"]);
  });
  it("setiap level punya 5 soal dengan kunci jawaban valid dan isi berbeda", () => {
    const seen = new Set<string>();
    for (let n = 1; n <= 30; n++) {
      const qs = getLevelQuestions(n);
      expect(qs).toHaveLength(5);
      for (const q of qs) expect(q.options[q.answer]).toBeDefined();
      seen.add(qs.map((q) => q.prompt).join("|"));
    }
    expect(seen.size).toBe(30);
  });
  it("persegi memiliki empat sisi dan sudut", () =>
    expect(shapes.find((s) => s.name === "Persegi")).toMatchObject({ sides: 4, corners: 4 }));
});
