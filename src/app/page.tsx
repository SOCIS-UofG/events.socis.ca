import Link from "next/link";
import { EventList } from "@/components/EventList";
import { getEvents, summarize } from "@/server/events";
import { can, PERMISSIONS } from "@/server/permissions";
import { getUser } from "@/server/session";
import { EventPoster } from "@/ui/EventPoster";

const SUGGEST_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfSPXRG02mReQ0XXx82Qyl2hubR32LiGUrgOu848EB-jwiCQg/viewform?usp=sf_link";
const CALENDAR_URL =
  "https://calendar.google.com/calendar/embed?src=2bd0bc6f74589224539f10fb141b809e2b2ae0863e500225868e3e67620cf677%40group.calendar.google.com&ctz=America%2FToronto";

export default async function EventsPage() {
  const [{ upcoming, past }, user] = await Promise.all([
    getEvents(),
    getUser(),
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
            <a className="button big" href={SUGGEST_URL}>
              Suggest an event
            </a>
            <a className="button big plain" href={CALENDAR_URL}>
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
