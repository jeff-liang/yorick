import { getProperty, Item } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { flag, remainingUses } from "../../../resourceInfo/daily";
import { gemstone } from "../../../resourceInfo/gems";

const skills = [
  ["Kill", "BOOM", "Instakill for about 150 substats"],
  ["Banish", "GONE", "50-turn banish costing a turn and drops"],
  ["Stun", "STUN", "Stun a monster"],
  ["Pals", "BUDS", "+5 familiar weight and +1 familiar XP for 25 turns"],
  ["Buff", "BUFF", "Gain a 25-turn buff"],
  ["Luck", "LUCK", "Gain Lucky!"],
];
const tapeTargets = [
  "elegant animated nightstand, tektite, pygmy witch nurse or The Frattlesnake",
  "bar, oil cartel, tomb rat king or mountain man",
  "War Hippy Baker, War Hippy Naturopathic Homeopath or Black Crayon Spiraling Shape",
  "met, Foodie Giant, red skeleton or tomb servant",
];
export default function Heartstone() {
  const gem = Item.get("Heartstone");
  const { available, equipped, gear, socketed } = gemstone(gem);
  if (!available) return null;
  const letters = getProperty("heartstoneLetters").toUpperCase();
  const progress = letters.length >= 4 ? "" : letters;
  const locked = skills.filter(([key]) => !flag(`heartstone${key}Unlocked`));
  return (
    <Tile linkedContent={gem}>
      {socketed && <Line>In the Eternity Codpiece.</Line>}
      {!equipped && (
        <Line equipItem={gear}>Equip {gear.name} to steal hearts.</Line>
      )}
      {letters && <Line>Letters collected — {letters}</Line>}
      {"TAPE".startsWith(progress) && (
        <Line>
          Spell TAPE. For {"TAPE"[progress.length]}, try{" "}
          {tapeTargets[progress.length]}.
        </Line>
      )}
      {locked.length > 0 && (
        <Line>
          Spell to unlock — {locked.map(([, word]) => word).join(", ")}.
        </Line>
      )}
      {skills
        .filter((skill) => !locked.includes(skill))
        .map(([key, word, description]) => {
          const property = `_heartstone${key}Used`;
          const left =
            key === "Luck"
              ? Number(!flag(property))
              : remainingUses(property, 5);
          return left > 0 ? (
            <Line key={key}>
              {word} ({left}) — {description}.
            </Line>
          ) : null;
        })}
    </Tile>
  );
}
