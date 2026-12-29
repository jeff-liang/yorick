import {
  Familiar,
  inebrietyLimit,
  myFamiliar,
  numericModifier,
} from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { NagPriority } from "../../../contexts/NagContext";
import useNag from "../../../hooks/useNag";
import { flag } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

export default function CoolerYeti() {
  const yeti = Familiar.get("Cooler Yeti");
  const available = haveUnrestricted(yeti) && inebrietyLimit() > 0;
  const xp = yeti.experience;
  const gain = 1 + numericModifier("Familiar Experience");
  const double = !flag("_coolerYetiAdventures");
  const active = myFamiliar() === yeti;
  const ready = available && active && double && xp >= 400;
  useNag(
    () => ({
      id: "yeti-double",
      priority: NagPriority.MID,
      imageUrl: "/images/itemimages/cooleryeti.gif",
      node: ready && (
        <Tile
          header="Double your next drink"
          id="yeti-double"
          linkedContent={yeti}
          href="/main.php?talktoyeti=1"
          linkEntireTile
        >
          Talk to your Yeti before drinking to spend 400 familiar XP.
        </Tile>
      ),
    }),
    [ready, yeti],
  );
  if (!available) return null;
  return (
    <Tile
      linkedContent={yeti}
      href={active ? "/main.php?talktoyeti=1" : "/familiar.php"}
    >
      <Line>
        {xp} familiar XP. Current gain {gain} per fight.
      </Line>
      {double &&
        (xp >= 400 ? (
          <Line takeFamiliar={yeti} color="blue.solid">
            {!active && "Switch to your Yeti. "}Spend 400 XP to double your next
            drink's adventures.
          </Line>
        ) : (
          <Line>
            {400 - xp} XP to double your next drink
            {gain > 0 &&
              ` (about ${plural(Math.ceil((400 - xp) / gain), "fight")})`}
            .
          </Line>
        ))}
      {xp >= 225 && (
        <Line>Spend 225 XP for 100 turns of +100% item and Meat drops.</Line>
      )}
    </Tile>
  );
}
