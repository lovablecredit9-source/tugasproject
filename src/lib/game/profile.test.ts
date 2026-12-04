import { describe, it, expect } from "vitest";
import { applyResult, newProgress, withProfile } from "./data";
import { AVATAR_IDS, AVATARS } from "./avatars";
import { GROUP } from "./group";

describe("Profil pemain", () => {
  it("nama dan avatar bisa diganti tanpa mengubah bintang, diamond, XP dan level", () => {
    const played = applyResult(withProfile(newProgress(), "Dina", "segitiga", AVATAR_IDS), 1, 5, 5).progress;
    const edited = withProfile(played, "  Bima  ", "topi", AVATAR_IDS);
    expect([edited.name, edited.avatar]).toEqual(["Bima", "topi"]);
    expect([edited.stars, edited.diamonds, edited.xp, edited.completed]).toEqual([played.stars, played.diamonds, played.xp, played.completed]);
  });
  it("nama kosong tidak menghapus nama lama dan avatar tak dikenal ditolak", () => {
    const p = withProfile(newProgress(), "Dina", "kacamata", AVATAR_IDS);
    expect(withProfile(p, "   ", "naga", AVATAR_IDS)).toMatchObject({ name: "Dina", avatar: "kacamata" });
  });
  it("tersedia beberapa pilihan avatar", () => {
    expect(AVATARS.length).toBeGreaterThanOrEqual(8);
  });
  it("identitas kelompok sesuai data tugas", () => {
    expect(GROUP.name).toBe("Kelompok Karyawan");
    expect(GROUP.members.map((m) => `${m.name} ${m.nim}`)).toEqual([
      "Agung Fitriadi 2483207003",
      "Khoniatul Mubarokah 2483207041",
      "Irwan Efendi 2483207075",
    ]);
    expect([GROUP.course, GROUP.lecturer]).toEqual(["Pemrograman Mobile", "Uli Rizki, M.Kom"]);
  });
});
