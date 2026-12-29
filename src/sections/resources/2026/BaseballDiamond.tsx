import { decode } from "html-entities";
import { getProperty, Item, Monster } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { remainingUses } from "../../../resourceInfo/daily";
import { gemstone } from "../../../resourceInfo/gems";
import { inventoryLink } from "../../../util/links";
import { plural } from "../../../util/text";

export default function BaseballDiamond() {
  const gem = Item.get("Baseball Diamond");
  const { available, equipped, gear, socketed } = gemstone(gem);
  if (!available) return null;
  const innings = remainingUses("_baseballInnings", 3);
  const team = getProperty("baseballTeam")
    .split(",")
    .map(Number)
    .filter((id) => id > 0);
  const copies = +getProperty("_curveballFightsLeft");
  const target = getProperty("_curveballMonster");
  const tracked = getProperty("trackedMonsters").split(":");
  const cheddar = tracked[tracked.indexOf("Baseball Diamond") - 1];
  if (!innings && !(copies > 0 && target) && !cheddar) return null;
  return (
    <Tile
      linkedContent={gem}
      href={equipped ? "/inventory.php?which=2" : inventoryLink(gear)}
    >
      {socketed && <Line>In the Eternity Codpiece.</Line>}
      {innings > 0 && (
        <>
          <Line equipItem={gear}>
            {!equipped && `Equip ${gear.name}. `}
            {plural(innings, "inning")} left.
          </Line>
          <Line>
            {team.length < 9
              ? `Recruit ${plural(9 - team.length, "more monster")} to play.`
              : "Ready to play. Keep curveball and scorcher targets near the end of the lineup."}
          </Line>
          {team.length > 0 && (
            <details>
              <summary>Lineup ({team.length}/9)</summary>
              {team.map((id, i) => (
                <Line key={i}>
                  {i + 1}. {decode(Monster.get(id).name)}
                </Line>
              ))}
            </details>
          )}
        </>
      )}
      {copies > 0 && !!target && (
        <Line>
          {plural(copies, "free copy", "free copies")} of {target} left.
        </Line>
      )}
      {cheddar && <Line>Cheddarball tracks {cheddar}.</Line>}
    </Tile>
  );
}
