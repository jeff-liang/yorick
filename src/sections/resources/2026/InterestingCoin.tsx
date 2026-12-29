import {
  availableAmount,
  getProperty,
  isUnrestricted,
  Item,
  mySpleenUse,
  spleenLimit,
} from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { flag, remainingUses } from "../../../resourceInfo/daily";
import { coinInterest, coinKill } from "../../../resourceInfo/shinies";
import { plural } from "../../../util/text";

const assets = [
  ["toxic asset", "forces all drops next fight"],
  ["liquid asset", "grants a monster replacement"],
  ["intangible asset", "converts Meat drops to stats"],
];

export default function InterestingCoin() {
  const coin = Item.get("Interesting Coin");
  const count = availableAmount(coin);
  if (!isUnrestricted(coin) || (!count && !flag("hasInterestingCoin"))) {
    return null;
  }
  const charges = +getProperty("exerciseLiquidityCharges");
  const room = spleenLimit() - mySpleenUse();
  const stock = assets
    .map(([name, benefit]) => ({
      name,
      benefit,
      left: remainingUses(`_itemBoughtPerDay${Item.get(name).id}`, 3),
    }))
    .filter(({ left }) => left > 0);
  return (
    <Tile linkedContent={coin} href="/shop.php?whichshop=interesting">
      <Line>
        {plural(count, "coin")} on hand. +{coinInterest(count)} at rollover at
        this balance.
      </Line>
      {coinKill() && (
        <Line color="blue.solid">
          Flip a coin in combat for a free kill before spending it. You keep the
          coin.
        </Line>
      )}
      {charges > 0 && (
        <Line>
          {plural(charges, "Exercise Liquidity cast")} to replace a monster.
        </Line>
      )}
      {count === 1 && (
        <Line>Keep the last coin overnight to earn three instead of one.</Line>
      )}
      {count > 0 && room > 0 && stock.length > 0 && (
        <details>
          <summary>Assets for one coin and one spleen each</summary>
          {stock.map(({ name, benefit, left }) => (
            <Line key={name}>
              {name} ({left} in stock) — {benefit}.
            </Line>
          ))}
        </details>
      )}
      {count >= 3 && (
        <Line>
          Homeowner's loam grows your garden one day. Prices start at three
          coins.
        </Line>
      )}
      {count >= 4 && remainingUses("_itemBoughtPerDay12308", 3) > 0 && (
        <Line>Savings bondo gives four free crafts for four coins.</Line>
      )}
    </Tile>
  );
}
