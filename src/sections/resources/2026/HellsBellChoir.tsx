import { Box, NativeSelect, Stack } from "@chakra-ui/react";
import { decode } from "html-entities";
import {
  getProperty,
  Item,
  Location,
  Monster,
  myAscensions,
  myId,
  myLocation,
  myTurncount,
} from "kolmafia";
import { get } from "libram";
import { useEffect, useState } from "react";
import { remoteCall } from "tome-kolmafia-lib";

import AsyncButton from "../../../components/AsyncButton";
import Line from "../../../components/Line";
import Tile from "../../../components/Tile";
import useLocalStorage from "../../../hooks/useLocalStorage";
import { remainingUses } from "../../../resourceInfo/daily";
import {
  bellCooldown,
  bellDemons,
  bellPassives,
  bellSetting,
  bellTargets,
  choirInstalled,
  familiarXP,
  hasBellTargets,
  retuneInterval,
  vibratingFights,
} from "../../../resourceInfo/shinies";
import { haveUnrestricted } from "../../../util/available";
import { inventoryLink } from "../../../util/links";
import { isNormalCampgroundPath } from "../../../util/paths";
import { inRun } from "../../../util/quest";
import { plural } from "../../../util/text";

// Only the first four bells select the monster. A fixed active demon lets
// Tome cache the same lookup across all demon previews.
function replacement(zone: Location, prefix: string) {
  return remoteCall<Monster | null>(
    "hellsBellsDemonReplacement",
    [zone, `${prefix}001`],
    Monster.none,
  );
}

interface PreviewProps {
  zone: Location;
  current: string;
  free: number;
  cooldown: number | null;
}

function BellOptimizer({ zone, current, free, cooldown }: PreviewProps) {
  const [prefix, setPrefix] = useState(familiarXP);
  const [suffix, setSuffix] = useState(() => {
    const active = current.slice(4);
    return bellSetting(current) && active !== "000"
      ? active
      : free > 0
        ? "010"
        : "011";
  });
  const groups = bellTargets((prefix) => replacement(zone, prefix));
  const selected = groups.find((group) =>
    group.options.some((option) => option.bits === prefix),
  );
  const passive = bellPassives.find((option) => option.bits === prefix);
  const demon = bellDemons.find((option) => option.bits === suffix);
  if (!groups.length) {
    return (
      <Line>No replacement targets found yet for {zone.identifierString}.</Line>
    );
  }
  return (
    <Stack gap={2} mt={1}>
      <Line>Pick a passive under the monster you want to replace.</Line>
      {groups.map(({ name, options }) => (
        <Box key={options[0].bits}>
          <Line fontWeight="bold">{decode(name)}</Line>
          {options.map((option) => (
            <Box
              as="button"
              key={option.bits}
              display="block"
              textAlign="left"
              cursor="pointer"
              w="full"
              py={0.5}
              px={1}
              borderRadius="sm"
              aria-pressed={option.bits === prefix}
              bg={option.bits === familiarXP ? "yellow.subtle" : undefined}
              color={option.bits === familiarXP ? "yellow.fg" : undefined}
              fontWeight={option.bits === familiarXP ? "bold" : undefined}
              _hover={{ textDecoration: "underline" }}
              onClick={() => setPrefix(option.bits)}
            >
              {option.bits === prefix ? "●" : "○"} {option.bits} {option.label}
              {current.startsWith(option.bits) ? " (current)" : ""}
            </Box>
          ))}
        </Box>
      ))}
      <NativeSelect.Root size="xs">
        <NativeSelect.Field
          aria-label="Demon to summon"
          value={suffix}
          onChange={(event) => setSuffix(event.target.value)}
        >
          {bellDemons.slice(1).map((option) => (
            <option key={option.bits} value={option.bits}>
              {option.bits} — {option.label}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
      {selected && passive && demon && (
        <>
          <Line>
            {decode(selected.name)} → {demon.label} demon with {passive.label}.
          </Line>
          {suffix === "010" && !free && (
            <Line color="orange.fg">Vibrating demons now cost a turn.</Line>
          )}
          {prefix + suffix === current ? (
            <Line>Already tuned to {current}.</Line>
          ) : (
            <AsyncButton
              disabled={!bellSetting(current) || (cooldown ?? 0) > 0}
              command={`hellsbells ${passive.command} ${demon.command}`}
            >
              {`Apply ${prefix}${suffix}${cooldown ? ` (wait ${plural(cooldown, "turn")})` : ""}`}
            </AsyncButton>
          )}
        </>
      )}
    </Stack>
  );
}

function ChoirPreview({
  zone,
  current,
  free,
  cooldown,
  hasTargets,
}: PreviewProps & { hasTargets: boolean }) {
  const [open, setOpen] = useState(false);
  const xpTarget = hasTargets ? replacement(zone, familiarXP) : null;
  return (
    <>
      <Line
        bg="yellow.subtle"
        color="yellow.fg"
        fontWeight="bold"
        px={1}
        borderRadius="sm"
      >
        1001 · +1 familiar XP
        {xpTarget &&
          xpTarget.id > 0 &&
          ` · replaces ${decode(xpTarget.name)} with a demon enabled`}
      </Line>
      {zone.id <= 0 ? (
        <Line>Choose an adventure zone to preview replacements.</Line>
      ) : !hasTargets ? (
        <Line>No monsters to replace in {zone.identifierString}.</Line>
      ) : (
        <details onToggle={(event) => setOpen(event.currentTarget.open)}>
          <summary style={{ cursor: "pointer" }}>
            Optimize bells for {zone.identifierString}
          </summary>
          {open && (
            <BellOptimizer
              key={zone.id}
              zone={zone}
              current={current}
              free={free}
              cooldown={cooldown}
            />
          )}
        </details>
      )}
    </>
  );
}

export default function HellsBellChoir() {
  const choir = Item.get("Hell's Bell Choir");
  if (!isNormalCampgroundPath() || !haveUnrestricted(choir)) return null;
  if (!choirInstalled()) {
    return get("_workshedItemUsed") ? null : (
      <Tile linkedContent={choir} href={inventoryLink(choir)}>
        <Line>
          Install in the workshed to replace natural encounters with demons.
        </Line>
      </Tile>
    );
  }
  const player = myId();
  const ascension = myAscensions();
  if (!player) return null;
  const key = `yorick-choir-${player}-${ascension}`;
  return <InstalledChoir key={key} storageKey={key} choir={choir} />;
}

function InstalledChoir({
  storageKey,
  choir,
}: {
  storageKey: string;
  choir: Item;
}) {
  const [saved, setSaved] = useLocalStorage<string>(storageKey, "");
  const turn = myTurncount();
  const running = inRun();
  const bits = getProperty("hellsBellChoirBells");
  const setting = bellSetting(bits);
  const { record, remaining } = bellCooldown(saved, bits, turn);
  const cooldown = running ? remaining : 0;
  useEffect(() => {
    if (running && saved !== record) setSaved(record);
  }, [running, saved, record, setSaved]);
  const demons = remainingUses("_hellsBellChoirDemonsDefeated", 66);
  const free = vibratingFights();
  const zone = myLocation();
  const hasTargets = demons > 0 && hasBellTargets(zone);
  const target =
    setting && setting.demon !== "No demon" && hasTargets
      ? replacement(zone, bits.slice(0, 4))
      : null;
  return (
    <Tile linkedContent={choir} href="/campground.php?action=workshed">
      {setting && (
        <Line>
          {bits} — {setting.passive}, {setting.demon}.
        </Line>
      )}
      <Line>
        {plural(demons, "replacement")} and{" "}
        {plural(free, "free vibrating demon fight")} left.
      </Line>
      {target && target.id > 0 && (
        <Line>
          Replaces {decode(target.name)} in {zone.identifierString} on natural
          encounters only.
        </Line>
      )}
      <Line aria-live="polite" color={cooldown ? "orange.fg" : undefined}>
        {cooldown === null
          ? "Last retune unknown."
          : cooldown > 0
            ? `Retune in ${plural(cooldown, "turn")} (turn ${turn + cooldown}).`
            : "Ready to retune."}
      </Line>
      {running && setting && (
        <details>
          <summary style={{ cursor: "pointer" }}>Sync cooldown</summary>
          <Line>
            Yorick tracks changes it sees. If the timer differs in the workshed,
            set the remaining turns here.
          </Line>
          <NativeSelect.Root size="xs">
            <NativeSelect.Field
              aria-label="Turns until retuning"
              value={cooldown ?? ""}
              onChange={(event) =>
                setSaved(`${bits}:${turn + Number(event.target.value)}`)
              }
            >
              <option value="" disabled>
                Choose remaining turns
              </option>
              {Array.from({ length: retuneInterval + 1 }, (_, n) => (
                <option key={n} value={n}>
                  {n ? plural(n, "turn") : "Ready now"}
                </option>
              ))}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </details>
      )}
      {demons > 0 ? (
        <ChoirPreview
          hasTargets={hasTargets}
          zone={zone}
          current={bits}
          free={free}
          cooldown={cooldown}
        />
      ) : (
        <Line bg="yellow.subtle" color="yellow.fg" fontWeight="bold">
          1001 · +1 familiar XP
        </Line>
      )}
      <details>
        <summary>Useful bell settings</summary>
        <Line>End with 000 to disable replacements.</Line>
        <Line>
          010 — vibrating for free fights. 011 — collector for other monsters’
          drops in the zone.
        </Line>
        <Line>
          001 — knife-faced for scaling stats. 100 — boozehound for booze. 101 —
          abdominous for food.
        </Line>
        <Line>
          110 — overdressed for familiar XP gear. 111 — attentive for the
          sunglasses case.
        </Line>
      </details>
    </Tile>
  );
}
