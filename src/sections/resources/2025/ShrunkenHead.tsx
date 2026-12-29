import { decode } from "html-entities";
import {
  equippedItem,
  familiarWeight,
  getProperty,
  haveEquipped,
  Item,
  itemDropsArray,
  Monster,
  myFamiliar,
  numericModifier,
} from "kolmafia";
import { $slot, clamp } from "libram";
import { remoteCall } from "tome-kolmafia-lib";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { NagPriority } from "../../../contexts/NagContext";
import useNag from "../../../hooks/useNag";
import { flag } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { dropRateModifier } from "../../../util/item";

function zombieDropChance(item: Item, rate: number) {
  // Zombie drops exclude the familiar's contribution to item drop.
  const familiar = myFamiliar();
  const gear = equippedItem($slot`familiar`);
  const weight =
    familiarWeight(familiar) +
    numericModifier("Familiar Weight") -
    numericModifier(gear, "Familiar Weight");
  const bonus =
    dropRateModifier(item) -
    numericModifier(familiar, "Item Drop", weight, gear);
  return clamp(Math.floor(rate * (1 + bonus / 100)), 0, 100);
}

export default function ShrunkenHead() {
  const head = Item.get("shrunken head");
  const hp = +getProperty("shrunkenHeadZombieHP");
  const owned = haveUnrestricted(head);
  const ready = owned && hp <= 0 && haveEquipped(head);
  useNag(
    () => ({
      id: "throw-head",
      priority: NagPriority.MID,
      imageUrl: "/images/itemimages/shrunkenhead.gif",
      node: ready && (
        <Tile
          header="Shrunken head equipped"
          id="throw-head"
          linkedContent={head}
        >
          Throw it at a monster to reanimate it for extra drops.
        </Tile>
      ),
    }),
    [head, ready],
  );
  if (!owned && !(hp > 0 && flag("hasShrunkenHead"))) {
    return null;
  }
  const name = getProperty("shrunkenHeadZombieMonster");
  const zombie = Monster.get(/^\d+$/.test(name) ? Number(name) : name);
  const drops =
    hp > 0
      ? itemDropsArray(zombie).filter(
          ({ type, rate }) => !/[npab]/.test(type) && rate > 0 && rate < 100,
        )
      : [];
  return (
    <Tile linkedContent={head}>
      {hp > 0 ? (
        <>
          <Line>
            {decode(zombie.name)} has {hp} HP left.
          </Line>
          <Line>
            {remoteCall<string[]>("shrunkenHeadZombie", [zombie], []).join(
              ", ",
            )}
          </Line>
          {drops.length > 0 && (
            <Line>
              Estimated drops on death —{" "}
              {drops
                .map(
                  ({ drop, rate }) =>
                    `${decode(drop.name)} ${zombieDropChance(drop, rate)}% (${rate}% base)`,
                )
                .join(", ")}
              .
            </Line>
          )}
        </>
      ) : (
        <Line equipItem={head}>
          {haveEquipped(head) ? "Throw the head" : "Equip and throw the head"}{" "}
          to reanimate a monster.
        </Line>
      )}
      <details>
        <summary>Suggested targets by base drop rate</summary>
        <Line>
          40% dairy goat or pygmy bowler. 25% baa-relief sheep. 20% pygmy
          janitor, spiny or toothy skeleton. 10% banshee librarian, mountain man
          or Smut Orc.
        </Line>
      </details>
    </Tile>
  );
}
