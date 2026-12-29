import { getProperty, haveEquipped, Item } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { bloodCost } from "../../../resourceInfo/daily";
import { gemstone } from "../../../resourceInfo/gems";
import { plural } from "../../../util/text";

const skills = [
  ["RefractedGaze", "Refracted Gaze", "Mysticality"],
  ["SweatBullets", "Sweat Bullets (free kill)", "Moxie"],
  ["SweatEquity", "Sweat Equity", "Moxie"],
  ["BloodGeyser", "Blood Geyser", "Muscle"],
  ["BloodBath", "Blood Bath", "Muscle"],
  ["BloodThinner", "Blood Thinner", "Muscle"],
  ["Dialitup", "Dial it up to 11", "Mysticality"],
  ["SpinalTapas", "Spinal Tapas", "Mysticality"],
  ["PheromoneCocktail", "Pheromone Cocktail", "Moxie"],
];
export default function BloodCubicZirconia() {
  const gem = Item.get("blood cubic zirconia");
  const { available, equipped, gear, socketed } = gemstone(gem);
  if (!available) return null;
  const charges = +getProperty("markYourTerritoryCharges");
  const costs = skills.map(([key, name, stat]) => {
    const cost = bloodCost(+getProperty(`_bcz${key}Casts`));
    return (
      <Line key={key} color={cost >= 1100000 ? "red.solid" : undefined}>
        {name} costs {cost.toLocaleString()} {stat} substats.
      </Line>
    );
  });
  return (
    <Tile linkedContent={gem}>
      {socketed && <Line>In the Eternity Codpiece.</Line>}
      {!equipped && <Line equipItem={gear}>Equip {gear.name} for skills.</Line>}
      {costs.slice(0, 3)}
      {equipped && haveEquipped(Item.get("Monodent of the Sea")) && (
        <Line>Seadent equipped for FLEESH.</Line>
      )}
      <details>
        <summary>Other cast costs</summary>
        {costs.slice(3)}
      </details>
      {charges > 0 && (
        <Line>
          {plural(charges, "Mark Your Territory charge")} for all-day banishes.
          Costs a turn and destroys drops.
        </Line>
      )}
    </Tile>
  );
}
