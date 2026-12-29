import {
  equippedItem,
  haveEquipped,
  isUnrestricted,
  Item,
  Slot,
} from "kolmafia";

import { haveUnrestricted } from "../util/available";

export function codpieceGems() {
  return [1, 2, 3, 4, 5].map((n) => equippedItem(Slot.get(`codpiece${n}`)));
}

export function gemstone(gem: Item) {
  const codpiece = Item.get("The Eternity Codpiece");
  const socketed = haveUnrestricted(codpiece) && codpieceGems().includes(gem);
  const gear = socketed ? codpiece : gem;
  return {
    available: socketed ? isUnrestricted(gem) : haveUnrestricted(gem),
    equipped: haveEquipped(gear),
    gear,
    socketed,
  };
}
