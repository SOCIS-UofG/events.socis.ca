"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isPast } from "@/ui/dates";
import { type Result } from "@/ui/forms/useAction";
import { toArtImage } from "@/ui/picture";
import { db } from "./db";
import { eventSchema } from "./eventForm";
import { catchUploadErrors, getFirstError, GONE, NOT_ALLOWED } from "./forms";
import { PERMISSIONS } from "./permissions";
import { deleteUpload, replacePicture } from "./photos";
import { getUser, getUserWho } from "./session";

const idSchema = z.string().min(1);
const DEFAULT_IMAGE = toArtImage(0);

export async function createEvent(form: FormData): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.createEvents))) {
    return NOT_ALLOWED;
  }

  const parsed = eventSchema.safeParse(Object.fromEntries(form));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const result = await catchUploadErrors(() =>
    replacePicture(form, DEFAULT_IMAGE, (image) =>
      db.event.create({ data: { ...parsed.data, image } }),
    ),
  );

  if (result.error) {
    return result;
  }

  revalidatePath("/", "layout");
  redirect("/next-steps");
}

export async function updateEvent(
  rawId: string,
  form: FormData,
): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.editEvents))) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(rawId);
  const parsed = eventSchema.safeParse(Object.fromEntries(form));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const event = await db.event.findUnique({ where: { id } });

  if (!event) {
    return GONE;
  }

  const result = await catchUploadErrors(() =>
    replacePicture(form, event.image, (image) =>
      db.event.update({ where: { id }, data: { ...parsed.data, image } }),
    ),
  );

  if (result.error) {
    return result;
  }

  revalidatePath("/", "layout");
  redirect(`/event/${id}`);
}

export async function deleteEvent(rawId: string): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.deleteEvents))) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(rawId);
  const event = await db.event.findUnique({ where: { id } });

  if (!event) {
    return GONE;
  }

  await db.event.delete({ where: { id } });
  await deleteUpload(event.image);
  revalidatePath("/", "layout");
  redirect("/");
}

/** One statement for each, so two people clicking at the same time can't undo each other. */
export async function setGoing(
  rawId: string,
  isGoing: boolean,
): Promise<Result> {
  const user = await getUser();

  if (!user) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(rawId);
  const event = await db.event.findUnique({ where: { id } });

  if (!event) {
    return GONE;
  }

  if (isPast(event.date)) {
    return { error: "This one's already over." };
  }

  if (isGoing) {
    await db.$executeRaw`
      UPDATE "Event" SET rsvps = array_append(rsvps, ${user.id})
      WHERE id = ${id} AND NOT (${user.id} = ANY(rsvps))`;
  } else {
    await db.$executeRaw`
      UPDATE "Event" SET rsvps = array_remove(rsvps, ${user.id})
      WHERE id = ${id}`;
  }

  revalidatePath("/", "layout");

  return {};
}
