import {
  Effect,
  Familiar,
  familiarEquippedEquipment,
  getProperty,
  haveEffect,
  Item,
  myFamiliar,
} from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { flag } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

const blessings = [
  ["Hot", "initiative and hot damage"],
  ["Cold", "Muscle and HP regen"],
  ["Spooky", "Mysticality and MP regen"],
  ["Stench", "fewer combats and stench resistance"],
  ["Sleaze", "Moxie and Meat drops"],
  ["Physical", "stats and damage reduction"],
];
export default function MeatShieldMaiden() {
  const maiden = Familiar.get("Meat Shield Maiden");
  if (!haveUnrestricted(maiden)) return null;
  const active = myFamiliar() === maiden;
  const tenderizer = Item.get("can of shield tenderizer");
  const song = haveEffect(Effect.get("Singing of your Prowess"));
  const unused = blessings.filter(
    ([element]) => !flag(`_blessingShield${element}Received`),
  );
  return (
    <Tile linkedContent={maiden}>
      {!active && (
        <Line takeFamiliar={maiden}>
          Take the Maiden for Meat and postcombat stats.
        </Line>
      )}
      <Line href={active && !song ? "/skillz.php" : undefined}>
        {song
          ? `${plural(song, "turn")} of Singing of your Prowess`
          : "Sing for 50 MP to get 25 turns of Prowess"}
        . +20% ML while the Maiden is active.
      </Line>
      {unused.length > 0 && (
        <>
          <Line>
            “Protect me!” forces a maximum hit. Survive it for a 50-turn
            blessing, once per element per day.
          </Line>
          {haveUnrestricted(tenderizer) && (
            <Line>
              {familiarEquippedEquipment(maiden) === tenderizer
                ? "Tenderizer equipped"
                : "Equip the tenderizer"}{" "}
              for one extra tier.
            </Line>
          )}
          <details>
            <summary>{plural(unused.length, "blessing")} available</summary>
            {unused.map(([element, buff]) => (
              <Line key={element}>
                {element === "Physical" ? "Non-elemental" : element} — {buff}.
              </Line>
            ))}
            <Line>Higher tiers start at 9, 36, 81 and 144 damage.</Line>
          </details>
        </>
      )}
      {unused.length < 6 && (
        <Line>
          Used today —{" "}
          {blessings
            .filter((b) => !unused.includes(b))
            .map(
              ([element]) =>
                `${element} tier ${getProperty(`blessingShield${element}Tier`)}`,
            )
            .join(", ")}
          .
        </Line>
      )}
    </Tile>
  );
}
