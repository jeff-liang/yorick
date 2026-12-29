import { availableAmount, Item, Location } from "kolmafia";
import { $item, $location, get, have } from "libram";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { remainingUses, usefulNookDigs } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { inventoryUseLink, parentPlaceLink } from "../../../util/links";
import { questFinished, questPastStep } from "../../../util/quest";
import { plural } from "../../../util/text";

export default function ArchaeologistsSpade() {
  const spade = Item.get("Archaeologist's Spade");
  if (!haveUnrestricted(spade)) return null;
  const digs = remainingUses("_archSpadeDigs", 11);
  if (!digs) return null;
  const ballroom = $location`The Haunted Ballroom`;
  const garves = $location`The Unquiet Garves`;
  const estimates: [Location, number][] = [
    [
      $location`The Haunted Kitchen`,
      have($item`Spookyraven billiards room key`) ||
      questFinished("questM20Necklace")
        ? 0
        : Math.ceil(Math.max(0, 21 - get("manorDrawerCount")) / 4) + 1,
    ],
    [ballroom, questPastStep("questL11Manor", 1) ? 0 : 5 - ballroom.turnsSpent],
    [
      $location`The Defiled Nook`,
      usefulNookDigs(
        get("cyrptNookEvilness"),
        availableAmount($item`evil eye`),
        digs,
      ),
    ],
    [garves, questFinished("questL11Shen") ? 0 : 5 - garves.turnsSpent],
  ];
  const useful = estimates.filter(([, count]) => count > 0);
  return (
    <Tile linkedContent={spade} href={inventoryUseLink(spade)}>
      <Line>
        {plural(digs, "dig")} left for free skeleton kills.{" "}
        {useful.length > 0 && "Estimated useful digs by zone"}
      </Line>
      {useful.map(([zone, count]) => (
        <Line key={zone.identifierString} href={parentPlaceLink(zone)}>
          {zone.identifierString} — {Math.min(count, digs)}
        </Line>
      ))}
      {!get("shenInitiationDay") && !questFinished("questL11Shen") && (
        <Line>Start Shen on day 2 for Garves skeletons.</Line>
      )}
    </Tile>
  );
}
