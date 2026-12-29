import { decode } from "html-entities";
import { getProperty, haveEquipped, Item, Monster, myLocation } from "kolmafia";

import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import { bridgeItemsNeeded } from "../../../questInfo/bridgeItemsNeeded";
import { remainingUses } from "../../../resourceInfo/daily";
import { acornMap } from "../../../resourceInfo/shinies";
import { haveUnrestricted } from "../../../util/available";
import { plural } from "../../../util/text";

const effects = {
  indoor: [
    "10–20 damage per round",
    "40% less damage taken",
    "Banish in this zone",
    "Spooky damage each round",
    "Bridge parts",
    "+50% initiative",
  ],
  outdoor: [
    "Weaken by 30%",
    "−5% combat",
    "−25% monster HP",
    "Occasional entangle",
    "Sleaze damage each round",
    "+30% item drops",
  ],
  underground: [
    "+15% stat gains",
    "+100% attributes",
    "Fruit drops",
    "4× target frequency",
    "Recover HP and MP",
    "Stun for three rounds",
  ],
  underwater: [
    "10–20% damage each round",
    "Sea fruit drops",
    "−10% combat",
    "Banish in this zone",
    "Attract sea cows",
    "−30% pressure",
  ],
};
const skills = [
  "Dissonant / Irritating Riff",
  "Cadenza / Badenza",
  "Accordion Bash / Shove",
  "Concerto / Chiasso de los Muertos",
  "Bawdy / Juvenile Refrain",
  "Cone / Line of Zydeco",
];
export default function LegendaryAcorndion() {
  const accordion = Item.get("legendary acorndion");
  if (!haveUnrestricted(accordion)) return null;
  const left = remainingUses("_legendaryAcornsUsed", 12);
  const zone = myLocation();
  const counts = acornMap(getProperty("_legendaryAcornZonesToday"));
  const planted = acornMap(getProperty("legendaryAcornsPlanted"));
  const slots = Math.max(0, 3 - Number(counts.get(zone.identifierString) ?? 0));
  const chance = remainingUses("_legendaryAcornBridgeParts", 10) * 5;
  const { lumberNeeded, fastenersNeeded } = bridgeItemsNeeded();
  const environment =
    getProperty("_seadentWaveZone") === zone.identifierString
      ? "underwater"
      : zone.environment;
  const local =
    environment === "none" || environment === "unknown"
      ? undefined
      : effects[environment];
  const banished = acornMap(getProperty("legendaryAcornBanishes")).get(
    String(zone.id),
  );
  const tracked = acornMap(getProperty("legendaryAcornFungalReplicas")).get(
    String(zone.id),
  );
  return (
    <Tile linkedContent={accordion}>
      <Line>{plural(left, "acorn")} left today. Up to three per zone.</Line>
      {left > 0 && !haveEquipped(accordion) && (
        <Line equipItem={accordion}>
          Equip the acorndion to plant with combat skills.
        </Line>
      )}
      {local && (
        <>
          <Line>
            {zone.identifierString} —{" "}
            {plural(Math.min(left, slots), "planting")} available.
          </Line>
          {banished && (
            <Line>
              Banished here —{" "}
              {banished
                .split(",")
                .map((id) => decode(Monster.get(+id).name))
                .join(", ")}
              .
            </Line>
          )}
          {tracked && (
            <Line>Tracking {decode(Monster.get(+tracked).name)} here.</Line>
          )}
        </>
      )}
      {chance > 0 && lumberNeeded + fastenersNeeded > 0 && (
        <Line>
          Plant Bawdy or Juvenile Refrain indoors for a {chance}% chance of
          lumber and a fastener after each fight.
        </Line>
      )}
      {left > 0 && (
        <details>
          <summary>Planting effects by zone type</summary>
          {Object.entries(effects)
            .sort(
              ([a], [b]) =>
                Number(b === environment) - Number(a === environment),
            )
            .map(([type, choices]) => (
              <details key={type}>
                <summary>{type}</summary>
                {choices.map((choice, i) => (
                  <Line key={i}>
                    {skills[i]} — {choice}.
                  </Line>
                ))}
              </details>
            ))}
        </details>
      )}
      {planted.size > 0 && (
        <details>
          <summary>Active zones ({planted.size})</summary>
          {Array.from(planted, ([place, bonuses]) => (
            <Line key={place}>
              {place} —{" "}
              {bonuses.toLowerCase().replaceAll("_", " ").replaceAll(",", ", ")}
              .
            </Line>
          ))}
        </details>
      )}
    </Tile>
  );
}
