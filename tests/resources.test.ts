import assert from "node:assert/strict";
import { test } from "node:test";

import {
  Item,
  Location,
  remoteCallFunction,
  setRemoteCallFunction,
} from "kolmafia";

import { graftId } from "../src/questInfo/zootomist";
import {
  bloodCost,
  cyberMilestone,
  mobiusInterval,
  remainingUses,
  usefulNookDigs,
} from "../src/resourceInfo/daily";
import { gemstone } from "../src/resourceInfo/gems";
import {
  acornMap,
  bellCooldown,
  bellDemons,
  bellPassives,
  bellSetting,
  bellTargets,
  coinInterest,
  cupFights,
  hasBellTargets,
  tombstoneSupply,
} from "../src/resourceInfo/shinies";

test("Möbius intervals use the number of completed encounters", () => {
  assert.deepEqual(
    Array.from({ length: 18 }, (_, n) => mobiusInterval(n)),
    [4, 7, 13, 19, 25, 31, 41, 41, 41, 41, 41, 51, 51, 51, 51, 51, 76, 76],
  );
});
test("Zirconia costs follow the late jump and stop at the last known cost", () => {
  assert.deepEqual(
    [0, 1, 11, 12, 15, 16].map(bloodCost),
    [11, 23, 37000, 420000, 3700000, 3700000],
  );
});
test("daily counters and socketed equipment", (t) => {
  const original = remoteCallFunction;
  t.after(() => setRemoteCallFunction(original));
  const gem = Object.assign(Object.create(Item.prototype), {
    name: "Heartstone",
  });
  const codpiece = Object.assign(Object.create(Item.prototype), {
    name: "The Eternity Codpiece",
  });
  let worn = false;
  let socketed = false;
  let allowed = true;
  setRemoteCallFunction(<T>(name: string, [arg]: unknown[], fallback: T): T => {
    if (name === "getProperty") return arg as T;
    if (
      name === "identity" &&
      (arg as Item).identifierString === codpiece.name
    ) {
      return codpiece;
    }
    if (name === "availableAmount") return Number(arg === codpiece) as T;
    if (name === "isUnrestricted") return (arg !== gem || allowed) as T;
    if (
      name === "equippedItem" &&
      socketed &&
      (arg as Item).identifierString === "codpiece5"
    ) {
      return gem;
    }
    if (name === "haveEquipped") return (arg === codpiece && worn) as T;
    return fallback;
  });
  assert.deepEqual(
    ["", "-1", "2", "3", "4"].map((prop) => remainingUses(prop, 3)),
    [3, 3, 1, 0, 0],
  );
  assert.equal(gemstone(gem).available, false);
  socketed = true;
  assert.deepEqual(gemstone(gem), {
    available: true,
    equipped: false,
    socketed: true,
    gear: codpiece,
  });
  worn = true;
  assert.equal(gemstone(gem).equipped, true);
  allowed = false;
  assert.equal(gemstone(gem).available, false);
});

test("Nook estimates respect the boss threshold, held evil eyes and remaining digs", () => {
  assert.equal(usefulNookDigs(13, 0, 10), 0);
  assert.equal(usefulNookDigs(14, 0, 10), 1);
  assert.equal(usefulNookDigs(20, 2, 10), 1);
  assert.equal(usefulNookDigs(20, 4, 10), 0);
  assert.equal(usefulNookDigs(50, 0, 3), 3);
});
test("CyberRealm milestones switch on the test and reward turns", () => {
  assert.deepEqual([8, 9, 10, 18, 19, 20].map(cyberMilestone), [
    "1 combat until the resistance test",
    "Get 11 elemental resistance for the test",
    "9 combats until the reward",
    "1 combat until the reward",
    "Collect the reward",
    "Complete",
  ]);
});

test("coin rollover preserves the minimum and rounds interest down", () => {
  assert.deepEqual(
    [0, 1, 19, 20, 21, 24, 25, 100].map(coinInterest),
    [1, 3, 3, 3, 4, 4, 5, 20],
  );
});
test("Cup of 13s starts with five charges and resets after a drop", () => {
  assert.equal(cupFights(5, 0), 6);
  assert.equal(cupFights(0, 1), 10);
  assert.equal(cupFights(9, 2), 1);
  assert.equal(cupFights(12, 3), 0);
});
test("acorn tracking keeps zone names, multiple effects and monster lists intact", () => {
  assert.deepEqual(
    [
      ...acornMap(
        "The Haunted Library:BANISH,BRIDGE_PARTS|Twin Peak:ITEM_DROPS",
      ),
    ],
    [
      ["The Haunted Library", "BANISH,BRIDGE_PARTS"],
      ["Twin Peak", "ITEM_DROPS"],
    ],
  );
  assert.equal(acornMap("91:234,456").get("91"), "234,456");
  assert.equal(acornMap("").size, 0);
});
test("choir decodes both bell groups and ignores incomplete data", () => {
  assert.deepEqual(bellSetting("1001010"), {
    passive: "+1 familiar XP",
    demon: "Vibrating",
  });
  assert.deepEqual(bellSetting("0000000"), {
    passive: "No passive",
    demon: "No demon",
  });
  assert.equal(bellSetting("1001"), null);
  assert.equal(bellSetting("1111111")?.demon, "Attentive");
});
test("tombstones count whole sets of three chunks within the daily limit", () => {
  assert.deepEqual(tombstoneSupply(8, 2, 11), {
    ready: 2,
    craftable: 2,
    needed: 19,
  });
  assert.deepEqual(tombstoneSupply(6, 2, 3), {
    ready: 2,
    craftable: 1,
    needed: 0,
  });
  assert.deepEqual(tombstoneSupply(40, 3, 0), {
    ready: 0,
    craftable: 0,
    needed: 0,
  });
});

test("choir groups all prefixes by monster and highlights 1001 first", () => {
  const groups = bellTargets((prefix) => {
    const id = 1 + (parseInt(prefix, 2) % 4);
    return { id, name: `monster ${id}` };
  });
  assert.equal(groups.length, 4);
  assert.equal(groups[0].name, "monster 2");
  assert.deepEqual(
    groups[0].options.map((p) => p.bits),
    ["1001", "0001", "0101", "1101"],
  );
  assert.equal(groups[0].options[0].command, "familiar");
  assert.equal(
    new Set(groups.flatMap((g) => g.options.map((p) => p.bits))).size,
    16,
  );
  assert.deepEqual(
    bellTargets(() => ({ id: 0, name: "none" })),
    [],
  );
});

test("all choir previews agree with the displayed seven-bit setting", () => {
  for (const passive of bellPassives) {
    for (const demon of bellDemons) {
      assert.deepEqual(bellSetting(passive.bits + demon.bits), {
        passive: passive.label,
        demon: demon.label,
      });
    }
  }
});

test("bell cooldown survives refreshes and unlocks exactly 30 turns after tuning", () => {
  const initial = bellCooldown("", "0000000", 0);
  assert.equal(initial.remaining, 0);
  const tuned = bellCooldown(initial.record, "1001010", 0);
  assert.equal(tuned.remaining, 30);
  assert.equal(bellCooldown(tuned.record, "1001010", 0).remaining, 30);
  assert.equal(bellCooldown(tuned.record, "1001010", 29).remaining, 1);
  assert.equal(bellCooldown(tuned.record, "1001010", 30).remaining, 0);
  assert.equal(bellCooldown(tuned.record, "1001010", 31).remaining, 0);
  assert.equal(bellCooldown(tuned.record, "1001011", 32).remaining, 30);
});

test("silencing a demon retains the timer and missing data does not reset it", () => {
  assert.equal(bellCooldown("1001010:50", "1001010", 0).record, "1001010:50");
  const muted = bellCooldown("1001010:50", "1001000", 25);
  assert.equal(muted.remaining, 25);
  assert.equal(bellCooldown(muted.record, "0000000", 30).remaining, 20);
  assert.equal(bellCooldown(muted.record, "", 30).record, muted.record);
  assert.equal(bellCooldown("", "1001010", 100).remaining, null);
  assert.equal(bellCooldown("1001010:", "1001010", 104).remaining, null);
  assert.equal(bellCooldown("1001010:111", "1001010", 104).remaining, 7);
});

test("the Shore has an adventure ID but no bell targets", (t) => {
  const original = remoteCallFunction;
  t.after(() => setRemoteCallFunction(original));
  const shore = {
    id: 355,
    identifierString: "The Shore, Inc. Travel Agency",
  } as Location;
  setRemoteCallFunction(
    <T>(name: string, [zone]: unknown[], fallback: T): T => {
      if (name === "getMonsters") {
        return (zone === shore ? [] : [{ id: 1 }]) as T;
      }
      return fallback;
    },
  );
  assert.equal(hasBellTargets(shore), false);
  assert.equal(hasBellTargets({ id: 15 } as Location), true);
});

test("the bell optimizer skips null replacements without losing valid options", () => {
  assert.deepEqual(
    bellTargets(() => null),
    [],
  );
  const groups = bellTargets((prefix) =>
    prefix === "1001" ? { id: 42, name: "test monster" } : null,
  );
  assert.deepEqual(
    groups.map((group) => group.options.map((option) => option.bits)),
    [["1001"]],
  );
});

test("Zootomist grafts never send toFamiliar conversions to the relay", (t) => {
  const original = remoteCallFunction;
  t.after(() => setRemoteCallFunction(original));
  let stored = "";
  setRemoteCallFunction(<T>(name: string, args: unknown[]): T => {
    assert.equal(name, "getProperty");
    assert.deepEqual(args, ["zootGraftedFootLeftFamiliar"]);
    return stored as T;
  });
  for (const invalid of ["", "0", "-1", "none", "12foo", "1.5"]) {
    stored = invalid;
    assert.equal(graftId("zootGraftedFootLeftFamiliar"), null);
  }
  stored = "42";
  assert.equal(graftId("zootGraftedFootLeftFamiliar"), 42);
});
