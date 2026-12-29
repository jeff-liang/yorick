import { decode } from "html-entities";
import {
  Effect,
  equippedItem,
  getPower,
  haveEquipped,
  Item,
  numericModifier,
} from "kolmafia";
import { $effect, $familiar, $skill, $slot, have } from "libram";
import { remoteCall } from "tome-kolmafia-lib";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { remainingUses } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

export default function PrismaticBeret() {
  const beret = Item.get("prismatic beret");
  if (!haveUnrestricted(beret)) return null;
  const busks = remainingUses("_beretBuskingUses", 5);
  if (!busks) return null;
  const hat = getPower(equippedItem($slot`hat`));
  const pants = getPower(equippedItem($slot`pants`));
  const power =
    getPower(equippedItem($slot`shirt`)) +
    (hat + pants) * (have($skill`Tao of the Terrapin`) ? 3 : 1) +
    (have($effect`Hammertime`) ? 3 * pants : 0);
  const effects = remoteCall<Record<string, number>>(
    "beretBuskingEffects",
    [],
    {},
  );
  return (
    <Tile linkedContent={beret}>
      <Line>
        {plural(busks, "busk")} left. Current outfit power {power}.
      </Line>
      {!haveEquipped(beret) && (
        <Line equipItem={beret}>Equip the beret to busk.</Line>
      )}
      {haveUnrestricted($familiar`Mad Hatrack`) &&
        equippedItem($slot`familiar`) !== beret && (
          <Line>Put the beret on a Mad Hatrack to vary your hat power.</Line>
        )}
      {Object.entries(effects).map(([name, turns]) => {
        if (name === "none") return <Line key={name}>{turns} Meat.</Line>;
        const effect = Effect.get(name);
        const bonuses = [
          "Meat Drop",
          "Item Drop",
          "Initiative",
          "Familiar Weight",
          "Familiar Experience",
        ]
          .map((mod) => [mod, numericModifier(effect, mod)] as const)
          .filter(([, value]) => value > 0)
          .map(([mod, value]) => `+${value} ${mod}`);
        if (name === "Dirty Pear") bonuses.push("double sleaze damage");
        return (
          <Line key={name} color={have(effect) ? "fg.subtle" : undefined}>
            {decode(name)} ({plural(turns, "turn")}) {bonuses.join(", ")}
          </Line>
        );
      })}
    </Tile>
  );
}
