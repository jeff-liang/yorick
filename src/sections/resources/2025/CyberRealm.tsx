import { haveEquipped, myLocation } from "kolmafia";
import { $item, $locations, $skill, get } from "libram";
import { FC } from "react";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { NagPriority } from "../../../contexts/NagContext";
import useNag from "../../../hooks/useNag";
import { cyberMilestone } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

const CyberRealm: FC = () => {
  const haveCyberRealm = haveUnrestricted($item`server room key`);
  const overclockFights = haveUnrestricted($skill`OVERCLOCK(10)`)
    ? get("_cyberFreeFights")
    : 10;
  const batWingsFights = get("_batWingsFreeFights");
  const batWingsEquipped = haveEquipped($item`bat wings`);
  const inCyberRealm =
    $locations`Cyberzone 1, Cyberzone 2, Cyberzone 3`.includes(myLocation());

  useNag(
    () => ({
      id: "cyberrealm-overclock-bat-wings-nag",
      priority: NagPriority.ERROR,
      imageUrl: "/images/itemimages/ss_overclocked.gif",
      node: haveCyberRealm &&
        overclockFights < 10 &&
        batWingsFights < 5 &&
        batWingsEquipped &&
        inCyberRealm && (
          <Tile
            header="Take off your bat wings"
            imageUrl="/images/itemimages/ss_overclocked.gif"
          >
            <Line fontWeight="bold">
              WARNING: CyberRealm will eat your bat wings free fights.
            </Line>
          </Tile>
        ),
    }),
    [
      batWingsEquipped,
      batWingsFights,
      haveCyberRealm,
      inCyberRealm,
      overclockFights,
    ],
  );

  if (!haveCyberRealm) return null;
  const turns = [
    get("_cyberZone1Turns"),
    get("_cyberZone2Turns"),
    get("_cyberZone3Turns"),
  ];
  const remaining = turns.reduce((total, n) => total + Math.max(0, 20 - n), 0);
  if (!remaining) return null;
  return (
    <Tile
      header="CyberRealm"
      linkedContent={$item`server room key`}
      href="/place.php?whichplace=serverroom"
    >
      <Line>
        {plural(remaining, "adventure")} left, including{" "}
        {Math.min(remaining, Math.max(0, 10 - overclockFights))} free with
        OVERCLOCK.
      </Line>
      {turns.map((n, i) => (
        <Line key={i} color={n === 9 || n === 19 ? "blue.solid" : undefined}>
          Zone {i + 1} — {cyberMilestone(n)}.
        </Line>
      ))}
    </Tile>
  );
};

export default CyberRealm;
