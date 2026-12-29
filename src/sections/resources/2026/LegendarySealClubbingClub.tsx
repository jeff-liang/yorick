import { getProperty, haveEquipped, Item, totalTurnsPlayed } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { NagPriority } from "../../../contexts/NagContext";
import useNag from "../../../hooks/useNag";
import { remainingUses } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

export default function LegendarySealClubbingClub() {
  const club = Item.get("legendary seal-clubbing club");
  const owned = haveUnrestricted(club);
  const monster = getProperty("clubEmNextWeekMonster");
  const turn = +getProperty("clubEmNextWeekMonsterTurn");
  const wait = Math.max(0, turn + 8 - totalTurnsPlayed());
  const pending = owned && !!monster && monster !== "none" && turn >= 0;
  useNag(
    () => ({
      id: "club-wanderer",
      priority: NagPriority.IMMEDIATE,
      imageUrl: "/images/itemimages/leg_club.gif",
      node: pending && wait <= 1 && (
        <Tile
          header="Club 'Em Into Next Week"
          linkedContent={club}
          id="club-wanderer-alert"
        >
          {monster} can wander {wait ? "after one more adventure" : "now"}.
        </Tile>
      ),
    }),
    [club, monster, pending, wait],
  );
  if (!owned) return null;
  const field = remainingUses("_clubEmBattlefieldUsed", 5);
  const next = remainingUses("_clubEmNextWeekUsed", 5);
  const back = remainingUses("_clubEmTimeUsed", 5);
  if (!field && !next && !back && !pending) return null;
  return (
    <Tile linkedContent={club}>
      {pending && (
        <Line>
          {monster} returns {wait ? `in ${plural(wait, "turn")}` : "now"}.
        </Line>
      )}
      {!haveEquipped(club) && field + next + back > 0 && (
        <Line equipItem={club}>Equip the club for skills.</Line>
      )}
      {field > 0 && (
        <Line>Across the Battlefield ({field}) forces encounters.</Line>
      )}
      {next > 0 && (
        <Line>
          Into Next Week ({next}) brings a monster back as a wanderer.
        </Line>
      )}
      {back > 0 && (
        <Line>Back in Time ({back}) kills for free without drops.</Line>
      )}
    </Tile>
  );
}
