import assert from "node:assert/strict";
import { test } from "node:test";

import { Item, remoteCallFunction, setRemoteCallFunction } from "kolmafia";

import {
  bloodCost,
  cyberMilestone,
  mobiusInterval,
  remainingUses,
  usefulNookDigs,
} from "../src/resourceInfo/daily";
import { gemstone } from "../src/resourceInfo/gems";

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
