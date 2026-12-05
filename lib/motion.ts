import { getObject, moonById, planetById } from "@/lib/catalog";
import { hypot, sub } from "@/lib/coords";
import { formatSpeed } from "@/lib/format";
import { getLang } from "@/lib/lang";
import { copy } from "@/lib/messages";
import { objectName } from "@/lib/present";
import { trueMeters } from "@/lib/positions";
import { SATURN_RING_ID } from "@/lib/rings";

const STEP_DAYS = 10 / 86400;

/** Snelheid in m/s langs de baan. Manen ten opzichte van hun planeet, de rest om de zon. */
export function orbitalSpeedMps(id: string, jd: number) {
  if (id === "zon") return 0;
  const moon = moonById.get(id);
  const moves = moon || planetById.has(id) || id === "pluto";
  if (!moves) return null;
  const at = (t: number) => {
    if (moon) return sub(trueMeters(id, t), trueMeters(moon.parent, t));
    return trueMeters(id, t);
  };
  const a = at(jd);
  const b = at(jd + STEP_DAYS);
  return hypot(sub(a, b)) / (STEP_DAYS * 86400);
}

export function speedPhrase(id: string, jd: number) {
  const m = copy();
  if (id === SATURN_RING_ID) return m.speedRings;
  if (id === "zon") return m.speedSun;
  const mps = orbitalSpeedMps(id, jd);
  if (mps == null) return m.speedStill;
  const moon = moonById.get(id);
  if (moon) {
    const parent = getObject(moon.parent);
    const name = parent ? objectName(parent) : moon.parent;
    if (moon.parent === "aarde" && getLang() === "nl") return `${formatSpeed(mps)} om de aarde`;
    return m.speedAround(formatSpeed(mps), name);
  }
  return m.speedAroundSun(formatSpeed(mps));
}

export function relativeAngleDeg(id: string, jd: number, days: number) {
  const moon = moonById.get(id);
  const at = (t: number) => {
    if (moon) return sub(trueMeters(id, t), trueMeters(moon.parent, t));
    return trueMeters(id, t);
  };
  const a = at(jd);
  const b = at(jd + days);
  const dot = a.x * b.x + a.y * b.y + a.z * b.z;
  const c = Math.min(1, Math.max(-1, dot / (hypot(a) * hypot(b) || 1)));
  return (Math.acos(c) * 180) / Math.PI;
}
