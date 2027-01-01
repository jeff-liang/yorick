import { getProperty } from "kolmafia";
import type { propertyTypes } from "libram";

type GraftProperty = Extract<
  propertyTypes.FamiliarProperty,
  `zootGrafted${string}Familiar`
>;

// Empty grafts are stored as "0". Libram's get() converts that to
// toFamiliar(0), which can fail serialization for the entire relay batch.
export function graftId(property: GraftProperty): number | null {
  const raw = getProperty(property);
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}
