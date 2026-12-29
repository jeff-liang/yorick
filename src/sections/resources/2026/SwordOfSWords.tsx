import { decode } from "html-entities";
import {
  availableAmount,
  Familiar,
  getProperty,
  itemDropsArray,
  Monster,
  myFamiliar,
} from "kolmafia";
import { $item, get } from "libram";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { bridgeItemsNeeded } from "../../../questInfo/bridgeItemsNeeded";
import { remainingUses } from "../../../resourceInfo/daily";
import { currentTombstones } from "../../../resourceInfo/shinies";
import { haveUnrestricted } from "../../../util/available";
import { dropRateModifier } from "../../../util/item";
import { plural } from "../../../util/text";

export default function SwordOfSWords() {
  const sword = Familiar.get("Sword of S Words");
  if (!haveUnrestricted(sword)) return null;
  const left = remainingUses("_swordOfSWordsKills", 100);
  const changes = remainingUses("_swordOfSWordsMonsterChanged", 3);
  const target = +getProperty("swordOfSWordsMonster");
  const monster = target > 0 ? Monster.get(target) : null;
  const active = myFamiliar() === sword;
  const { fastenersNeeded, lumberNeeded } = bridgeItemsNeeded();
  const { needed } = currentTombstones();
  const bricks =
    13 - get("_shadowBricksUsed") - availableAmount($item`shadow brick`);
  return (
    <Tile linkedContent={sword}>
      <Line>
        {plural(left, "drop replacement")} and{" "}
        {plural(changes, "target change")} left today.
      </Line>
      {monster && (
        <Line>
          Stored target — {decode(monster.name)}. Carries over at rollover.
        </Line>
      )}
      {monster && left > 0 && (
        <>
          <Line
            takeFamiliar={sword}
            color={active ? "orange.solid" : undefined}
          >
            {active
              ? "Normal drops are replaced. Use “stop killing those guys” to clear the target."
              : "Take the sword to replace normal drops."}
          </Line>
          <details>
            <summary>Estimated drops with current bonuses</summary>
            {itemDropsArray(monster)
              .filter(({ type, rate }) => rate > 0 && !/[pab]/.test(type))
              .map(({ drop, rate }, i) => (
                <Line key={i}>
                  {decode(drop.name)} —{" "}
                  {Math.min(
                    100,
                    rate * (1 + dropRateModifier(drop) / 100),
                  ).toFixed(1)}
                  %
                </Line>
              ))}
          </details>
        </>
      )}
      {changes > 0 && (
        <Line takeFamiliar={sword}>
          Use “kill a lot of these guys” in combat to store a target.
        </Line>
      )}
      {changes > 0 && left > 0 && needed > 0 && (
        <Line>
          Target a garden statue or rose garden gnome for{" "}
          {plural(needed, "statuary chunk")} toward today's free kills.
        </Line>
      )}
      {changes > 0 && left > 0 && bricks > 0 && (
        <Line>
          Target a shadow slab for up to{" "}
          {plural(bricks, "more usable shadow brick")} today.
        </Line>
      )}
      {changes > 0 && left > 0 && lumberNeeded + fastenersNeeded > 0 && (
        <Line>
          Target a Smut Orc for bridge materials. Still need {lumberNeeded}{" "}
          lumber and {fastenersNeeded} fasteners.
        </Line>
      )}
    </Tile>
  );
}
