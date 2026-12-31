import { type Metadata } from "next";
import { createEvent } from "@/server/actions";
import { getEventFields } from "@/server/eventForm";
import { can, PERMISSIONS } from "@/server/permissions";
import { getUser } from "@/server/session";
import { Editor } from "@/ui/forms/Editor";
import { NotAllowed, SignInFirst } from "@/ui/notices";

export const metadata: Metadata = { title: "New event" };

export default async function CreatePage() {
  const user = await getUser();

  if (!user) {
    return <SignInFirst site="events" />;
  }

  if (!can(user, PERMISSIONS.createEvents)) {
    return <NotAllowed />;
  }

  return (
    <Editor
      title="New event"
      submitLabel="Post it"
      cancelHref="/"
      fields={getEventFields()}
      picture={{ art: 0 }}
      isPinned={false}
      onSave={createEvent}
    />
  );
}
