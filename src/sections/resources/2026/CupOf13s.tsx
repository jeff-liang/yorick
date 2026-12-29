import {
  getProperty,
  haveEquipped,
  inebrietyLimit,
  Item,
  itemAmount,
  myInebriety,
} from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { cupFights } from "../../../resourceInfo/shinies";
import { haveUnrestricted } from "../../../util/available";
import { inventoryLink } from "../../../util/links";
import { plural } from "../../../util/text";

const mixers = [
  ["bat hat", "5 adventures"],
  ["dripping meat staff", "4 adventures"],
  ["yam", "4 adventures"],
  ["meat shield", "4 adventures"],
  ["dripping meat crossbow", "+5 familiar XP for 60 turns"],
  ["bar whip", "+5 familiar XP for 20 turns"],
  ["green pixel potion", "+50% items for 20 turns"],
  ["scrumptious reagent", "+100% initiative for 20 turns"],
  ["porquoise", "+5 cold resistance for 60 turns"],
];
export default function CupOf13s() {
  const cup = Item.get("Cup of 13s");
  if (!haveUnrestricted(cup)) return null;
  const jewels = +getProperty("_cupOf13sJewels");
  const drops = +getProperty("_cupOf13sDrops");
  const fights = cupFights(+getProperty("_cupOf13sCharges"), drops);
  const held = mixers.filter(([name]) => itemAmount(Item.get(name)) > 0);
  return (
    <Tile linkedContent={cup} href={inventoryLink(cup)}>
      <Line equipItem={cup}>
        {!haveEquipped(cup) && "Equip the cup. "}
        {plural(drops, "booze drop")} today. Next in about{" "}
        {plural(fights, "combat")}.
      </Line>
      <Line color={jewels ? undefined : "orange.solid"}>
        {jewels}/13 adventures left from mixing.{" "}
        {jewels === 0 && "Further drinks only grant buffs and stats."}
      </Line>
      {myInebriety() < inebrietyLimit() && (
        <>
          <Line>
            Mix three items for one drunkenness. Ode gives no extra turns.
          </Line>
          {held.length > 0 && (
            <details>
              <summary>Useful ingredients in inventory</summary>
              {held.map(([item, bonus]) => (
                <Line key={item}>
                  {item} — {bonus}
                </Line>
              ))}
            </details>
          )}
        </>
      )}
    </Tile>
  );
}
