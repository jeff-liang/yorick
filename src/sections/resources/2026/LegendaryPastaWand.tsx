import { decode } from "html-entities";
import {
  availableAmount,
  getProperty,
  Item,
  mySpleenUse,
  myThrall,
  spleenLimit,
} from "kolmafia";
import { $skill, get, have } from "libram";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { flag, remainingUses } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { questFinished } from "../../../util/quest";
import { plural } from "../../../util/text";

const ingredients = [
  "can of tuna",
  "alien salad",
  "ratbatatouille",
  "spicy onigiri",
  "haunted crudit&eacute;s",
  "sauced mutton",
  "hot honey ant",
  "tomb aspic",
  "later tots",
];
export default function LegendaryPastaWand() {
  const wand = Item.get("legendary pasta wand");
  if (!haveUnrestricted(wand)) return null;
  const thrall = myThrall();
  const free = remainingUses("_legendaryPastaWandCrafting", 5);
  const noodles = availableAmount(Item.get("legendary noodles"));
  const mastery = have($skill`Pastamastery`);
  const summon = mastery
    ? get("noodleSummons") < 3
    : !flag("_legendaryPastaWaveCast");
  const held = ingredients
    .filter((name) => have(Item.get(name)))
    .map((name) => decode(name));
  const combat = +getProperty("legendaryNoodlesAmygdala");
  const skin = +getProperty("legendaryNoodlesSkin");
  const stomach = +getProperty("legendaryNoodlesStomach");
  return (
    <Tile linkedContent={wand} href="/craft.php?mode=cook">
      <Line>
        {plural(free, "free cook")} left. {plural(noodles, "bundle")} of
        legendary noodles.
      </Line>
      {summon && (
        <Line href="/skillz.php">
          Cast {mastery ? "Pastamastery" : "Wave your Pasta Wand"} to summon
          noodles.
        </Line>
      )}
      {held.length > 0 ? (
        <Line>Cook with {held.join(", ")}.</Line>
      ) : (
        <Line>
          Look for hot honey ants in the Desert or haunted crudités in the
          Defiled Nook.
        </Line>
      )}
      {combat > 0 && (
        <Line color="blue.solid">
          {plural(combat, "forced combat")} left where possible.
        </Line>
      )}
      {skin > 0 && (
        <Line>Damage protection for {plural(skin, "more fight")}.</Line>
      )}
      {stomach > 0 && (
        <Line>Double effect duration on {plural(stomach, "more food")}.</Line>
      )}
      {!questFinished("questL08Trapper") && (
        <Line>Force five combats to hunt ninja snowman assassins.</Line>
      )}
      {!flag("_legendaryNoodlesSpleen") && mySpleenUse() < spleenLimit() && (
        <Line>Trade one fullness for one spleen once today.</Line>
      )}
      <Line>
        Other meal options include 50 familiar XP or protection for five fights.
      </Line>
      {thrall.id > 0 && (
        <Line>
          {thrall.identifierString} is level {thrall.level}.{" "}
          {thrall.level < 11
            ? "Equip the wand for extra thrall XP and level 11 perks."
            : thrall.currentModifiers}
        </Line>
      )}
      {thrall.level >= 11 && thrall.identifierString === "Vermincelli" && (
        <Line>
          {plural(
            remainingUses("_legendaryVermincelliFreeRats", 3),
            "free rat fight",
          )}{" "}
          left.
        </Line>
      )}
      {thrall.level >= 11 &&
        thrall.identifierString === "Spice Ghost" &&
        !flag("_legendarySpiceGhostFood") && (
          <Line>+2 adventures from the next food.</Line>
        )}
      {thrall.level >= 11 && thrall.identifierString === "Lasagmbie" && (
        <Line>
          {plural(remainingUses("_legendaryLasagmbieMana", 11), "MP refill")}{" "}
          left.
        </Line>
      )}
    </Tile>
  );
}
