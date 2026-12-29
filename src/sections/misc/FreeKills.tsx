import { decode } from "html-entities";
import {
  availableAmount,
  getWorkshed,
  Item,
  mySpleenUse,
  Skill,
  spleenLimit,
} from "kolmafia";
import { $effect, $item, $items, $skill, clamp, get, have, sum } from "libram";
import { FC } from "react";

import Line from "../../components/Line";
import Tile from "../../components/Tile";
import { remainingUses } from "../../resourceInfo/daily";
import { coinKill, currentTombstones } from "../../resourceInfo/shinies";
import { haveUnrestricted } from "../../util/available";
import { inventoryLink } from "../../util/links";
import { plural } from "../../util/text";

// Item, Skill, or [name, have()]
type Source = Item | Skill | [string, () => boolean];

function haveSource(source: Source) {
  return Array.isArray(source) ? source[1]() : have(source);
}

function nineVoltCount() {
  return Math.floor(
    (sum(
      [
        [$item`battery (AAA)`, 1],
        [$item`battery (AA)`, 2],
        [$item`battery (D)`, 3],
        [$item`battery (9-Volt)`, 4],
        [$item`battery (lantern)`, 4],
        [$item`battery (car)`, 4],
      ] as [Item, number][],
      ([item, multiplier]) => multiplier * availableAmount(item),
    ) +
      sum(get("_pottedPowerPlant").split(","), (s) => +s && parseInt(s))) /
      4,
  );
}

interface FreeKillSource {
  // What gives your account access to this free kill.
  source: Source;
  // How to immediately use this free kill source.
  thing: Item | Skill;
  caption?: () => string;
  captionPlural?: () => string;
  remaining: () => number;
}

const SHERIFF_PIECES = $items`Sheriff pistol, Sheriff badge, Sheriff moustache`;
const FREE_KILL_SOURCES: FreeKillSource[] = [
  {
    source: ["Interesting Coin", coinKill],
    thing: Item.get("Interesting Coin"),
    caption: () => "Interesting Coin flip",
    remaining: () => 1,
  },
  {
    source: ["Tombstones", () => true],
    thing: Item.get("partial tombstone"),
    caption: () => "partial tombstone",
    remaining: () => {
      const { ready, craftable } = currentTombstones();
      return ready + craftable;
    },
  },
  {
    source: [
      "Legendary club",
      () => haveUnrestricted(Item.get("legendary seal-clubbing club")),
    ],
    thing: Skill.get("Club 'Em Back in Time"),
    caption: () => "Back in Time kill without drops",
    captionPlural: () => "Back in Time kills without drops",
    remaining: () => remainingUses("_clubEmTimeUsed", 5),
  },
  {
    source: [
      "Archaeologist's Spade",
      () => haveUnrestricted(Item.get("Archaeologist's Spade")),
    ],
    thing: Item.get("Archaeologist's Spade"),
    caption: () => "skeleton dig",
    remaining: () => remainingUses("_archSpadeDigs", 11),
  },
  {
    source: $skill`Shattering Punch`,
    thing: $skill`Shattering Punch`,
    remaining: () => 3 - get("_shatteringPunchUsed"),
    captionPlural: () => "Shattering Punches",
  },
  {
    source: $skill`Gingerbread Mob Hit`,
    thing: $skill`Gingerbread Mob Hit`,
    remaining: () => (get("_gingerbreadMobHitUsed") ? 0 : 1),
  },
  {
    source: $item`Asdon Martin keyfob (on ring)`,
    thing: $skill`Asdon Martin: Missile Launcher`,
    caption: () => "Missile Launcher",
    remaining: () =>
      getWorkshed() === $item`Asdon Martin keyfob (on ring)` &&
      !get("_missileLauncherUsed")
        ? 1
        : 0,
  },
  {
    source: $item`Lil' Doctor™ bag`,
    thing: $skill`Chest X-Ray`,
    remaining: () => 3 - get("_chestXRayUsed"),
  },
  {
    source: $item`replica bat-oomerang`,
    thing: $item`replica bat-oomerang`,
    remaining: () => 3 - get("_usedReplicaBatoomerang"),
    caption: () => "replica bat-oomerang use",
  },
  {
    source: ["Shocking Lick", () => true],
    thing: $skill`Shocking Lick`,
    remaining: () => get("shockingLickCharges") + nineVoltCount(),
  },
  {
    source: $item`Everfull Dart Holster`,
    thing: $skill`Darts: Aim for the Bullseye`,
    caption: () => "darts bullseye",
    remaining: () => (have($effect`Everything Looks Red`) ? 0 : 1),
  },
  {
    source: [
      "Sheriff Outfit",
      () => SHERIFF_PIECES.every((item) => have(item)),
    ],
    thing: $skill`Assert your Authority`,
    caption: () => "authority assertion",
    remaining: () => 3 - get("_assertYourAuthorityCast"),
  },
  {
    source: $item`Breathitin™`,
    thing: $item`Breathitin™`,
    remaining: () =>
      5 *
        clamp(
          availableAmount($item`Breathitin™`),
          0,
          Math.floor((spleenLimit() - mySpleenUse()) / 2),
        ) +
      get("breathitinCharges"),
    caption: () => "Breathitin™ charge",
  },
  {
    source: $item`shadow brick`,
    thing: $item`shadow brick`,
    remaining: () =>
      Math.min(
        availableAmount($item`shadow brick`),
        13 - get("_shadowBricksUsed"),
      ),
  },
  {
    source: $item`groveling gravel`,
    thing: $item`groveling gravel`,
    remaining: () => availableAmount($item`groveling gravel`),
  },
  {
    source: $item`powdered madness`,
    thing: $item`powdered madness`,
    remaining: () =>
      Math.min(
        availableAmount($item`powdered madness`),
        5 - get("_powderedMadnessUses"),
      ),
  },
  {
    source: $item`power pill`,
    thing: $item`power pill`,
    remaining: () =>
      Math.min(availableAmount($item`power pill`), 20 - get("_powerPillUses")),
  },
];

const FreeKills: FC = () => {
  const count = sum(FREE_KILL_SOURCES, ({ source, remaining }) =>
    haveSource(source) ? remaining() : 0,
  );
  return (
    count > 0 && (
      <Tile
        header={plural(count, "free kill")}
        id="free-kills"
        imageUrl="/images/itemimages/kneestick.gif"
      >
        {FREE_KILL_SOURCES.map(
          ({ source, thing, caption, captionPlural, remaining }) =>
            !haveSource(source) || remaining() <= 0 ? null : (
              <Line
                key={
                  Array.isArray(source) ? source[0] : source.identifierString
                }
                color={have(thing) ? undefined : "fg.subtle"}
                href={
                  source instanceof Item && !have(thing)
                    ? inventoryLink(source)
                    : undefined
                }
              >
                {plural(
                  remaining(),
                  caption?.() ?? decode(thing.name),
                  captionPlural?.() ??
                    (caption
                      ? `${caption()}s`
                      : "plural" in thing
                        ? decode(thing.plural)
                        : `${decode(thing.name)}s`),
                )}
                .
              </Line>
            ),
        )}
      </Tile>
    )
  );
};

export default FreeKills;
