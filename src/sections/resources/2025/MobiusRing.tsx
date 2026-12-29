import {
  getProperty,
  haveEquipped,
  Item,
  myTurncount,
  totalTurnsPlayed,
} from "kolmafia";
import { remoteCall } from "tome-kolmafia-lib";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { NagPriority } from "../../../contexts/NagContext";
import useNag from "../../../hooks/useNag";
import { mobiusInterval, remainingUses } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

export default function MobiusRing() {
  const ring = Item.get("M&ouml;bius ring");
  const owned = haveUnrestricted(ring);
  const last = +getProperty("_lastMobiusStripTurn");
  const count = +getProperty("_mobiusStripEncounters");
  const elapsed = last ? totalTurnsPlayed() - last : myTurncount();
  const wait = Math.max(0, mobiusInterval(count) - elapsed);
  const free = remainingUses("_timeCopsFoughtToday", 11);
  const danger = owned && !free && haveEquipped(ring);
  useNag(
    () => ({
      id: "mobius-warning",
      priority: danger ? NagPriority.ERROR : NagPriority.MID,
      imageUrl: "/images/itemimages/moebiusring.gif",
      node: owned && (danger || (!wait && free > 0)) && (
        <Tile header="Möbius ring" id="mobius-reminder" linkedContent={ring}>
          {danger
            ? "Time cops now cost turns. Consider removing the ring."
            : "Wear the ring for a Möbius noncombat now."}
        </Tile>
      ),
    }),
    [danger, owned, wait, free, ring],
  );
  if (!owned) return null;
  const paradox = remoteCall<number>("myParadoxicity", [], 0);
  const rate =
    paradox === 19 ? 19 : 2 ** Math.min(5, 1 + Math.floor(paradox / 5));
  return (
    <Tile linkedContent={ring}>
      <Line>
        Noncombat #{count + 1}{" "}
        {wait ? `in ${plural(wait, "turn")}` : "available now"}. The following
        one is at least {wait + mobiusInterval(count + 1)} turns away.
      </Line>
      <Line color={!free ? "red.solid" : undefined}>
        {free}/11 free time cops left at {rate}% encounter rate.
      </Line>
      <Line>
        {paradox} Paradoxicity.{" "}
        {paradox < 13 && "Reach 13 for +100% item and +50% booze drops."}
      </Line>
    </Tile>
  );
}
