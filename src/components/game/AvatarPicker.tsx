import { Check } from "lucide-react";
import { AVATARS } from "@/lib/game/avatars";

export function AvatarPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div className="avatar-picker" role="radiogroup" aria-label="Pilih avatar">
      {AVATARS.map((a) => (
        <button
          key={a.id}
          type="button"
          role="radio"
          aria-checked={value === a.id}
          aria-label={a.label}
          title={a.label}
          className={`avatar-option ${value === a.id ? "selected" : ""}`}
          onClick={() => onChange(a.id)}
        >
          <img src={a.url} alt="" loading="lazy" draggable={false} />
          {value === a.id && <Check className="avatar-check" />}
        </button>
      ))}
    </div>
  );
}
