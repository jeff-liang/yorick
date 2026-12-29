import { availableAmount, haveEquipped, Item } from "kolmafia";
import { $skill, have } from "libram";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { NagPriority } from "../../../contexts/NagContext";
import useNag from "../../../hooks/useNag";
import { flag } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { inventoryActionLink } from "../../../util/links";
import { plural } from "../../../util/text";

export default function AprilShowerThoughts() {
  const shield = Item.get("April Shower Thoughts shield");
  const owned = haveUnrestricted(shield);
  const collect = owned && !flag("_aprilShowerGlobsCollected");
  const ray =
    owned &&
    have($skill`Northern Explosion`) &&
    !flag("_aprilShowerNorthernExplosion");
  const equipped = haveEquipped(shield);
  useNag(
    () => ({
      id: "shower-thoughts",
      priority: NagPriority.LOW,
      imageUrl: "/images/itemimages/aprilcal.gif",
      node: (collect || (ray && equipped)) && (
        <Tile
          header="April Shower Thoughts"
          id="shower-reminder"
          linkedContent={shield}
        >
          {collect && (
            <Line href={inventoryActionLink("shower")}>
              Collect today's globs.
            </Line>
          )}
          {ray && equipped && (
            <Line>Northern Explosion can yellow ray a monster.</Line>
          )}
        </Tile>
      ),
    }),
    [collect, ray, equipped, shield],
  );
  if (!owned) return null;
  const globs = availableAmount(Item.get("glob of wet paper"));
  if (!globs && !collect && !ray) return null;
  return (
    <Tile linkedContent={shield} href="/shop.php?whichshop=showerthoughts">
      {collect && (
        <Line href={inventoryActionLink("shower")}>Shower for globs.</Line>
      )}
      <Line>{plural(globs, "glob", "globs")} of wet paper for crafting.</Line>
      {ray && (
        <Line equipItem={shield}>
          {!equipped && "Equip the shield. "}Northern Explosion yellow ray
          available.
        </Line>
      )}
    </Tile>
  );
}
