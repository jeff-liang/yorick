import { getProperty, haveEquipped, Item } from "kolmafia";
import { $effect, have } from "libram";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { flag, remainingUses } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { inventoryLink } from "../../../util/links";
import { plural } from "../../../util/text";

export default function Monodent() {
  const dent = Item.get("Monodent of the Sea");
  if (!haveUnrestricted(dent)) return null;
  const level = Math.min(10, Math.max(1, +getProperty("seadentLevel")));
  const prefix = [
    "Mono",
    "Bi",
    "Tri",
    "Qua",
    "Penta",
    "Hexa",
    "Hepta",
    "Octo",
    "Nona",
    "Deca",
  ][level - 1];
  const kills = +getProperty("seadentConstructKills");
  const strikes = remainingUses("_seadentLightningUsed", 11);
  const flooded = flag("_seadentWaveUsed");
  return (
    <Tile
      header={`${prefix}dent of the Sea`}
      linkedContent={dent}
      href={inventoryLink("dent of the sea")}
    >
      <Line>
        {flooded
          ? `Flooded ${getProperty("_seadentWaveZone")}`
          : "Flood a zone"}{" "}
        for +30% item and Meat drops.
      </Line>
      {strikes > 0 && (
        <Line>
          {plural(strikes, "lightning strike")} left. Banish all day and keep
          drops at the cost of a turn.
        </Line>
      )}
      {!haveEquipped(dent) && (
        <Line equipItem={dent}>
          Equip the spear{flooded && !have($effect`Fishy`) && " for Fishy"}.
        </Line>
      )}
      {kills < 100 && (
        <Line>
          {kills}/100 constructs killed.{" "}
          {plural((Math.floor(Math.sqrt(kills)) + 1) ** 2 - kills, "kill")}{" "}
          until the next upgrade.
        </Line>
      )}
    </Tile>
  );
}
