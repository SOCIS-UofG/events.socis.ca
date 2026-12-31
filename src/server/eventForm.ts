import { z } from "zod";
import { getDay, getTime, joinDate } from "@/ui/dates";
import { type EditorField } from "@/ui/forms/Editor";

export const LIMITS = {
  name: 50,
  description: 300,
  location: 50,
  perk: 30,
  perks: 5,
} as const;

const MOST_PERK_LETTERS = (LIMITS.perk + 2) * LIMITS.perks;

function isRealDay(day: string): boolean {
  const date = new Date(`${day}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day);
}

function splitPerks(text: string): string[] {
  return text
    .split(",")
    .map((perk) => perk.trim())
    .filter(Boolean);
}

export const eventSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "It needs a name.")
      .max(LIMITS.name, "The name's too long."),
    description: z
      .string()
      .trim()
      .min(1, "Say what it is.")
      .max(LIMITS.description, "The description's too long."),
    location: z
      .string()
      .trim()
      .min(1, "Say where it is.")
      .max(LIMITS.location, "The place is too long."),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a day.")
      .refine(isRealDay, "That day doesn't exist."),
    time: z
      .string()
      .regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, "That time doesn't exist."),
    perks: z
      .string()
      .transform(splitPerks)
      .pipe(
        z
          .array(z.string().max(LIMITS.perk, "One of the perks is too long."))
          .max(LIMITS.perks, `You can add up to ${LIMITS.perks} perks.`),
      ),
    pinned: z.literal("on").optional(),
  })
  .transform(({ date, time, pinned, ...rest }) => ({
    ...rest,
    date: joinDate(date, time),
    pinned: pinned === "on",
  }));

interface EventValues {
  name: string;
  description: string;
  location: string;
  date: string;
  perks: string[];
}

export function getEventFields(event?: EventValues): EditorField[] {
  return [
    {
      name: "name",
      label: "Name",
      value: event?.name ?? "",
      hint: "LAN Party",
      maxLength: LIMITS.name,
      isRequired: true,
    },
    {
      name: "date",
      label: "Day",
      type: "date",
      value: getDay(event?.date ?? "") ?? "",
      isRequired: true,
      isHalf: true,
    },
    {
      name: "time",
      label: "Time, if you know it",
      type: "time",
      value: getTime(event?.date ?? "") ?? "",
      isHalf: true,
    },
    {
      name: "location",
      label: "Place",
      value: event?.location ?? "",
      hint: "Reynolds Building",
      maxLength: LIMITS.location,
      isRequired: true,
    },
    {
      name: "description",
      label: "What is it?",
      value: event?.description ?? "",
      hint: "Bring your PC or borrow one.",
      maxLength: LIMITS.description,
      isLong: true,
      isRequired: true,
    },
    {
      name: "perks",
      label: "Perks, split by commas",
      value: event?.perks.join(", ") ?? "",
      hint: "Pizza, Prizes",
      maxLength: MOST_PERK_LETTERS,
    },
  ];
}
