import { availableAmount, getCampground, isUnrestricted, Item } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { flag } from "../../../resourceInfo/daily";
import { currentTombstones } from "../../../resourceInfo/shinies";
import { haveUnrestricted } from "../../../util/available";
import { inventoryLink } from "../../../util/links";
import { canAccessGarden } from "../../../util/paths";
import { plural } from "../../../util/text";

export default function BlackRoseGarden() {
  const rose = Item.get("black garden rose");
  const pass = Item.get("pressed black garden rose");
  const days = getCampground()["black garden rose"] ?? 0;
  const visiting = flag("_blackRoseGardenToday");
  const planted =
    days > 0 || Object.hasOwn(getCampground(), "black garden rose");
  const access =
    canAccessGarden() &&
    isUnrestricted(rose) &&
    (planted || visiting || haveUnrestricted(pass));
  const chunk = Item.get("statuary chunk");
  const { chunks, ready, craftable, needed } = currentTombstones();
  if (!access && !chunks) return null;
  const pentacles = availableAmount(Item.get("black rose pentacle"));
  const keys = availableAmount(Item.get("black thorn key"));
  return (
    <Tile
      header="Black Rose Garden"
      linkedContent={rose}
      linkHide
      href={
        !access
          ? inventoryLink(chunk)
          : planted || visiting
            ? "/campground.php?action=rosegarden"
            : inventoryLink(pass)
      }
    >
      <Line href={chunks ? inventoryLink(chunk) : undefined}>
        {plural(chunks, "statuary chunk")}. {ready} partial tombstones ready and{" "}
        {craftable} craftable for free kills.
      </Line>
      {needed > 0 && (
        <Line>
          Use three chunks per tombstone. {needed} more chunks to reach the
          daily limit.
        </Line>
      )}
      {access && (
        <>
          {planted && (
            <Line>
              {plural(days, "day")} of growth.{" "}
              {days > 0 &&
                `The maze starts today with ${days + 1} free fights.`}
            </Line>
          )}
          {visiting && <Line>Day pass active.</Line>}
          {!visiting && haveUnrestricted(pass) && (
            <Line href={inventoryLink(pass)}>
              A pressed rose opens a separate maze for the day.
            </Line>
          )}
          {flag("_blackRoseGardenReset") && (
            <Line>The maze resets at rollover.</Line>
          )}
          <Line>Press Tab in the maze to see available encounters.</Line>
          {pentacles > 0 ? (
            <Line>
              Trade a pentacle at the fountain for Lucky! and 50 turns of +5
              familiar weight and XP.
            </Line>
          ) : (
            <Line>
              The fountain offers +50% initiative for 1,000 Meat or +50 HP and
              +25 MP for 1 Meat.
            </Line>
          )}
          {keys > 0 && (
            <Line>{plural(keys, "black thorn key")} for locked chests.</Line>
          )}
        </>
      )}
    </Tile>
  );
}
