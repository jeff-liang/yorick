import { availableAmount, Familiar, Item, myFamiliar } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { NagPriority } from "../../../contexts/NagContext";
import useNag from "../../../hooks/useNag";
import { remainingUses } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

export default function SkeletonOfCrimboPast() {
  const skeleton = Familiar.get("Skeleton of Crimbo Past");
  const owned = haveUnrestricted(skeleton);
  const fights = remainingUses("_knuckleboneDrops", 100);
  const rests = remainingUses("_knuckleboneRests", 5);
  const active = owned && myFamiliar() === skeleton;
  useNag(
    () => ({
      id: "knucklebones",
      priority: NagPriority.LOW,
      imageUrl: "/images/itemimages/skeletonocp.gif",
      node: active && (
        <Tile
          header="Knucklebone drops"
          id="knucklebones"
          linkedContent={skeleton}
          href="/main.php?talktosocp=1"
        >
          {fights === 0
            ? "No more combat drops today."
            : `${plural(fights, "combat drop")} left.`}{" "}
          {plural(rests, "rest drop")} left.
        </Tile>
      ),
    }),
    [active, skeleton, fights, rests],
  );
  if (!owned) return null;
  return (
    <Tile
      linkedContent={skeleton}
      href={active ? "/main.php?talktosocp=1" : "/familiar.php"}
    >
      <Line>
        {plural(availableAmount(Item.get("knucklebone")), "knucklebone")} on
        hand.
      </Line>
      <Line color={fights === 0 ? "red.solid" : undefined}>
        {fights} combat drops and {rests} rest drops left.
      </Line>
      {fights > 0 && (
        <details>
          <summary>Drop chances by phylum</summary>
          <Line>90% skeleton. 70% orc or pirate. 50% dude, elf or hobo.</Line>
          <Line>
            30% beast, demon, goblin, humanoid or undead. 20% fish, penguin or
            weird. 10% construct or bug. Other phyla give none.
          </Line>
        </details>
      )}
    </Tile>
  );
}
