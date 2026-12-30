import {
  availableAmount,
  getMonsters,
  getWorkshed,
  isUnrestricted,
  Item,
  Location,
} from "kolmafia";

import { haveUnrestricted } from "../util/available";
import { isNormalCampgroundPath } from "../util/paths";

import { flag, remainingUses } from "./daily";

export function coinInterest(coins: number) {
  return coins === 0 ? 1 : coins <= 20 ? 3 : Math.floor(coins / 5);
}

export function coinKill() {
  return (
    haveUnrestricted(Item.get("Interesting Coin")) &&
    !flag("_interestingCoinHeads")
  );
}

export function cupFights(charges: number, drops: number) {
  // KoLmafia starts the first cycle with five charges, then resets to zero.
  return Math.max(0, (drops === 0 ? 11 : 10) - charges);
}

export function acornMap(value: string) {
  const entries = new Map<string, string>();
  for (const pair of value.split("|")) {
    const separator = pair.lastIndexOf(":");
    if (separator > 0) {
      entries.set(pair.slice(0, separator), pair.slice(separator + 1));
    }
  }
  return entries;
}

export function choirInstalled() {
  const choir = Item.get("Hell's Bell Choir");
  return (
    getWorkshed() === choir && isUnrestricted(choir) && isNormalCampgroundPath()
  );
}

export function vibratingFights() {
  if (!choirInstalled()) return 0;
  return Math.min(
    remainingUses("_vibratingDemonsDefeated", 7),
    remainingUses("_hellsBellChoirDemonsDefeated", 66),
  );
}

export const familiarXP = "1001";

export const bellPassives = [
  { bits: "0000", label: "No passive", command: "nopassive" },
  { bits: "0001", label: "Muscle", command: "muscle" },
  { bits: "0010", label: "Mysticality", command: "mysticality" },
  { bits: "0011", label: "Moxie", command: "moxie" },
  { bits: "0100", label: "All substats", command: "stats" },
  { bits: "0101", label: "+10 HP", command: "hp" },
  { bits: "0110", label: "+10 MP", command: "mp" },
  { bits: "0111", label: "+5 HP and MP", command: "hpmp" },
  { bits: "1000", label: "+10 Meat", command: "meat" },
  { bits: "1001", label: "+1 familiar XP", command: "familiar" },
  { bits: "1010", label: "Physical damage", command: "physical" },
  { bits: "1011", label: "Hot damage", command: "hot" },
  { bits: "1100", label: "Cold damage", command: "cold" },
  { bits: "1101", label: "Spooky damage", command: "spooky" },
  { bits: "1110", label: "Stench damage", command: "stench" },
  { bits: "1111", label: "Sleaze damage", command: "sleaze" },
];

export const bellDemons = [
  { bits: "000", label: "No demon", command: "nodemon" },
  { bits: "001", label: "Knife-faced", command: "knife" },
  { bits: "010", label: "Vibrating", command: "vibrating" },
  { bits: "011", label: "Collector", command: "collector" },
  { bits: "100", label: "Boozehound", command: "boozehound" },
  { bits: "101", label: "Abdominous", command: "abdominous" },
  { bits: "110", label: "Overdressed", command: "overdressed" },
  { bits: "111", label: "Attentive", command: "attentive" },
];

export function bellSetting(bits: string) {
  if (!/^[01]{7}$/.test(bits)) return null;
  return {
    passive: bellPassives[parseInt(bits.slice(0, 4), 2)].label,
    demon: bellDemons[parseInt(bits.slice(4), 2)].label,
  };
}

export const retuneInterval = 30;

// KoLmafia reports the configuration but not when it changed. Persist the
// next legal turn alongside the last observed setting for this ascension.
export function bellCooldown(record: string, bits: string, turn: number) {
  const [previous, savedTurn] = record.split(":");
  const known = bellSetting(previous) !== null;
  const ready = Number(savedTurn);
  let readyAt =
    known && savedTurn && Number.isInteger(ready) && ready >= 0 ? ready : null;

  if (!bellSetting(bits)) return { record, remaining: null };
  // Tome can briefly report turn zero before the run data arrives.
  if (readyAt !== null && readyAt > turn + retuneInterval) {
    return { record, remaining: retuneInterval };
  }

  if (!known) {
    if (bits === "0000000") readyAt = 0;
  } else if (previous !== bits) {
    // Silencing replacements early doesn't start a fresh cooldown.
    const silenced =
      bits === "0000000" ||
      (bits.endsWith("000") && previous.slice(0, 4) === bits.slice(0, 4));
    if (!silenced) readyAt = turn + retuneInterval;
  }
  return {
    record: `${bits}:${readyAt ?? ""}`,
    remaining: readyAt === null ? null : Math.max(0, readyAt - turn),
  };
}

// Visit the familiar XP setting first so both its monster and its passive
// lead the list, without changing the binary order used by bellSetting.
const previewOrder = [...bellPassives].sort(
  (a, b) => Number(b.bits === familiarXP) - Number(a.bits === familiarXP),
);

// Locations such as the Shore have an adventure ID but no monster pool.
export function hasBellTargets(zone: Location) {
  return zone.id > 0 && (getMonsters(zone)?.length ?? 0) > 0;
}

export function bellTargets(
  lookup: (prefix: string) => { id: number; name: string } | null | undefined,
) {
  const groups = new Map<
    number,
    { name: string; options: typeof bellPassives }
  >();
  for (const passive of previewOrder) {
    const monster = lookup(passive.bits);
    if (!monster || monster.id <= 0) continue;
    const group = groups.get(monster.id) ?? { name: monster.name, options: [] };
    group.options.push(passive);
    groups.set(monster.id, group);
  }
  return [...groups.values()];
}

export function tombstoneSupply(
  chunks: number,
  stones: number,
  usesLeft: number,
) {
  const ready = Math.min(usesLeft, stones);
  const craftable = Math.min(usesLeft - ready, Math.floor(chunks / 3));
  return {
    ready,
    craftable,
    needed: Math.max(0, 3 * (usesLeft - ready) - chunks),
  };
}

export function currentTombstones() {
  const chunk = Item.get("statuary chunk");
  const stone = Item.get("partial tombstone");
  const chunks = isUnrestricted(chunk) ? availableAmount(chunk) : 0;
  const usesLeft = isUnrestricted(stone)
    ? remainingUses("_partialTombstonesUsed", 11)
    : 0;
  return {
    chunks,
    ...tombstoneSupply(chunks, availableAmount(stone), usesLeft),
  };
}
