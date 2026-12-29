import {
  canAdventure,
  getProperty,
  haveOutfit,
  Item,
  Location,
  myAscensions,
} from "kolmafia";
import { $item, $location, get, have } from "libram";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { gemstone } from "../../../resourceInfo/gems";
import { parentPlaceLink } from "../../../util/links";
import { questFinished, questPastStep } from "../../../util/quest";

export default function PeridotOfPeril() {
  const gem = Item.get("Peridot of Peril");
  const { available, equipped, gear, socketed } = gemstone(gem);
  if (!available) return null;
  const used = new Set(getProperty("_perilLocations").split(",").map(Number));
  const manor = !questPastStep("questL11Manor", 4) && !have($item`wine bomb`);
  const ingredients = manor && !have($item`unstable fulminate`);
  const targets: [Location, string, boolean][] = [
    [
      $location`Cobb's Knob Harem`,
      "Knob Goblin Harem Girl",
      !questFinished("questL05Goblin") &&
        !haveOutfit("Knob Goblin Harem Girl Disguise"),
    ],
    [
      $location`The Defiled Niche`,
      "dirty old lihc",
      get("cyrptNicheEvilness") > 13,
    ],
    [
      $location`The Defiled Nook`,
      "toothy sklelton",
      get("cyrptNookEvilness") > 13,
    ],
    [
      $location`Twin Peak`,
      "bearpig topiary animal",
      get("twinPeakProgress") < 14,
    ],
    [
      $location`The Beanbat Chamber`,
      "beanbat",
      !questPastStep("questL10Garbage", 1) && !have($item`enchanted bean`),
    ],
    [
      $location`The Penultimate Fantasy Airship`,
      "quiet healer",
      !questPastStep("questL10Garbage", 7),
    ],
    [
      $location`The Hidden Temple`,
      "baa-relief sheep",
      get("lastTempleButtonsUnlock") < myAscensions() &&
        !have($item`stone wool`),
    ],
    [
      $location`The Haunted Library`,
      "writing desk",
      get("lastSecondFloorUnlock") < myAscensions() &&
        get("writingDesksDefeated") < 5,
    ],
    [
      $location`The Haunted Bedroom`,
      "animated ornate nightstand",
      !questFinished("questM21Dance") &&
        !have($item`Lady Spookyraven's finest gown`),
    ],
    [
      $location`The Haunted Wine Cellar`,
      "possessed wine rack",
      ingredients && !have($item`bottle of Chateau de Vinegar`),
    ],
    [
      $location`The Haunted Laundry Room`,
      "cabinet of Dr. Limpieza",
      ingredients && !have($item`blasting soda`),
    ],
    [
      $location`The Haunted Boiler Room`,
      "monstrous boiler",
      manor && have($item`unstable fulminate`),
    ],
    [
      $location`The Hidden Bowling Alley`,
      "pygmy bowler",
      get("hiddenBowlingAlleyProgress") < 6,
    ],
    [
      $location`The Hidden Hospital`,
      "pygmy witch surgeon",
      get("hiddenHospitalProgress") < 6,
    ],
    [
      $location`The Hidden Office Building`,
      "pygmy witch accountant",
      get("hiddenOfficeProgress") < 6,
    ],
    [
      $location`Inside the Palindome`,
      "racecar Bob",
      !questFinished("questL11Palindome"),
    ],
  ];
  const picks = targets.filter(
    ([zone, , needed]) => needed && !used.has(zone.id) && canAdventure(zone),
  );
  if (!picks.length) return null;
  return (
    <Tile linkedContent={gem}>
      <Line equipItem={gear}>
        {!equipped && `Equip ${gear.name}. `}
        {socketed && equipped && "In the Eternity Codpiece. "}Pick a monster
        once per zone today.
      </Line>
      {picks.map(([zone, name]) => (
        <Line key={zone.id} href={parentPlaceLink(zone)}>
          {name} ({zone.identifierString})
        </Line>
      ))}
    </Tile>
  );
}
