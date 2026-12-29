import { decode } from "html-entities";
import { getProperty, haveEquipped, Item, myDaycount } from "kolmafia";
import { remoteCall } from "tome-kolmafia-lib";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

export default function PortableLaughingStock() {
  const stock = Item.get("Portable Laughing Stock");
  if (!haveUnrestricted(stock)) return null;
  const fights = +getProperty("_laughingStockCharges");
  const fruit = +getProperty("_laughingStockFruitDropped");
  const predictions =
    myDaycount() <= 4
      ? remoteCall<Record<string, Item>>(
          "portableLaughingStockDrops",
          [fights + 40],
          {},
        )
      : {};
  const upcoming = Object.entries(predictions)
    .filter(([n]) => +n > fights)
    .slice(0, 4);
  return (
    <Tile linkedContent={stock}>
      <Line equipItem={stock}>
        {!haveEquipped(stock) && "Equip for fruit. "}
        {fruit} fruit in {plural(fights, "combat")} today.
      </Line>
      {upcoming.map(([n, item]) => (
        <Line key={n}>
          {decode(item.name)} in {plural(+n - fights, "combat")}.
        </Line>
      ))}
      <Line>Taunt your foe to stagger and delevel by 20%.</Line>
      <details>
        <summary>Special fruit bonuses</summary>
        <Line>
          Antique watermelon boosts HP and weapon damage. Quince boosts MP and
          spell damage. Classic banana improves ranged damage and damage
          reduction.
        </Line>
      </details>
    </Tile>
  );
}
