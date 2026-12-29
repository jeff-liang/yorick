import { getProperty } from "kolmafia";

// KoLmafia properties newer than the bundled libram definitions.
export function flag(property: string) {
  return getProperty(property) === "true";
}

export function remainingUses(property: string, limit: number) {
  return Math.max(0, limit - Math.max(0, Number(getProperty(property)) || 0));
}

export function mobiusInterval(encounters: number) {
  return (
    [4, 7, 13, 19, 25, 31][encounters] ??
    (encounters < 11 ? 41 : encounters < 16 ? 51 : 76)
  );
}

export function bloodCost(casts: number) {
  const costs = [
    11, 23, 37, 110, 230, 370, 1100, 2300, 3700, 11000, 23000, 37000, 420000,
    1100000, 2300000, 3700000,
  ];
  return costs[Math.min(casts, costs.length - 1)];
}

export function usefulNookDigs(evil: number, eyes: number, digs: number) {
  return Math.max(0, Math.min(digs, Math.ceil((evil - 13) / 3) - eyes));
}

export function cyberMilestone(turns: number) {
  if (turns >= 20) return "Complete";
  if (turns === 19) return "Collect the reward";
  if (turns === 9) return "Get 11 elemental resistance for the test";
  const test = turns < 9;
  const fights = (test ? 9 : 19) - turns;
  return `${fights} combat${fights === 1 ? "" : "s"} until the ${test ? "resistance test" : "reward"}`;
}
