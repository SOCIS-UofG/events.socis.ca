import { type Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteEvent, updateEvent } from "@/server/actions";
import { db } from "@/server/db";
import { getEventFields } from "@/server/eventForm";
import { can, PERMISSIONS } from "@/server/permissions";
import { getUser } from "@/server/session";
import { Editor } from "@/ui/forms/Editor";
import { NotAllowed, SignInFirst } from "@/ui/notices";
import { readPicture } from "@/ui/picture";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUser();

  if (!user) {
    return <SignInFirst site="events" />;
  }

  if (!can(user, PERMISSIONS.editEvents)) {
    return <NotAllowed />;
  }

  const event = await db.event.findUnique({ where: { id } });

  if (!event) {
    notFound();
  }

  const canDelete = can(user, PERMISSIONS.deleteEvents);

  return (
    <Editor
      title="Edit event"
      submitLabel="Save it"
      cancelHref={`/event/${id}`}
      fields={getEventFields(event)}
      picture={readPicture(event.image, id)}
      isPinned={event.pinned}
      onSave={updateEvent.bind(null, id)}
      onDelete={canDelete ? deleteEvent.bind(null, id) : undefined}
    />
  );
}
