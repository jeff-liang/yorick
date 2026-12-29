import { Item } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { flag, remainingUses } from "../../../resourceInfo/daily";
import { haveUnrestricted } from "../../../util/available";
import { inventoryActionLink } from "../../../util/links";
import { plural } from "../../../util/text";

export default function AlliedRadioBackpack() {
  const radio = Item.get("Allied Radio Backpack");
  if (!haveUnrestricted(radio)) return null;
  const drops = remainingUses("_alliedRadioDropsUsed", 3);
  if (!drops) return null;
  return (
    <Tile linkedContent={radio} href={inventoryActionLink("requestdrop")}>
      <Line>
        {plural(drops, "airdrop")} left. Request SNIPER SUPPORT to force a
        noncombat.
      </Line>
      {!flag("_alliedRadioMaterielIntel") && (
        <Line>MATERIAL INTEL gives +100% item drops for 10 turns.</Line>
      )}
      <Line>Request FUEL or RATIONS for adventures.</Line>
    </Tile>
  );
}
