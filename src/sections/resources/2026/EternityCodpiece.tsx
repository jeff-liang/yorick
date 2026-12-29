import { decode } from "html-entities";
import { Item } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { codpieceGems } from "../../../resourceInfo/gems";
import { haveUnrestricted } from "../../../util/available";
import { inventoryLink } from "../../../util/links";

export default function EternityCodpiece() {
  const codpiece = Item.get("The Eternity Codpiece");
  if (!haveUnrestricted(codpiece)) return null;
  const gems = codpieceGems().filter((item) => item.id > 0);
  return (
    <Tile linkedContent={codpiece} href={inventoryLink(codpiece)}>
      <Line>
        {gems.length}/5 sockets filled.{" "}
        {gems.map((item) => decode(item.name)).join(", ")}
      </Line>
    </Tile>
  );
}
