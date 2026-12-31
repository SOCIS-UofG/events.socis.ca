import Link from "next/link";
import { EventList } from "@/components/EventList";
import { getEvents, summarize } from "@/server/events";
import { getLinks } from "@/server/siteLinks";
import { can, PERMISSIONS } from "@/server/permissions";
import { getUser } from "@/server/session";
import { EventPoster } from "@/ui/EventPoster";

export default async function EventsPage() {
  const [{ upcoming, past }, user, links] = await Promise.all([
    getEvents(),
    getUser(),
    getLinks(),
  ]);
  const newEvent = can(user, PERMISSIONS.createEvents) && (
    <Link className="button big" href="/create">
      New event
    </Link>
  );

  return (
    <>
      <EventList events={upcoming.map(summarize)} tools={newEvent} />
      <section className="band split">
        <h2 className="title">Got a better idea?</h2>
        <div>
          <p>Tell us what we should run next.</p>
          <div className="row">
            <a className="button big" href={links.suggest}>
              Suggest an event
            </a>
            <a className="button big plain" href={links.calendar}>
              Open the calendar
            </a>
          </div>
        </div>
      </section>
      {past.length > 0 && (
        <>
          <section className="band raised">
            <h2 className="title">What you missed</h2>
          </section>
          <section className="posters">
            {past.map((event) => (
              <EventPoster key={event.id} event={summarize(event)} />
            ))}
          </section>
        </>
      )}
    </>
  );
}
