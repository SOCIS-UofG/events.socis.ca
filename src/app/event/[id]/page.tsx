import { type Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { GoingButton } from "@/components/GoingButton";
import { db } from "@/server/db";
import { getEvents, summarize } from "@/server/events";
import { can, PERMISSIONS } from "@/server/permissions";
import { getUser } from "@/server/session";
import { formatDate, isPast } from "@/ui/dates";
import { EventPoster } from "@/ui/EventPoster";
import { readPicture } from "@/ui/picture";
import { PictureView } from "@/ui/PictureView";
import { SIGN_IN_PATH } from "@/ui/sites";

const COUNT_OTHERS = 3;

interface PageProps {
  params: Promise<{ id: string }>;
}

const findEvent = cache((id: string) => db.event.findUnique({ where: { id } }));

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const event = await findEvent(id);

  return { title: event?.name, description: event?.description };
}

export default async function EventPage({ params }: PageProps) {
  const { id } = await params;
  const [event, user, { upcoming }] = await Promise.all([
    findEvent(id),
    getUser(),
    getEvents(),
  ]);

  if (!event) {
    notFound();
  }

  const isOver = isPast(event.date);
  const count = event.rsvps.length;
  const others = upcoming
    .filter((other) => other.id !== id)
    .slice(0, COUNT_OTHERS);

  return (
    <>
      <section className="halves below-nav">
        <div className="photo">
          <PictureView picture={readPicture(event.image, event.id)} />
        </div>
        <div className="details">
          <p className="when">
            {formatDate(event.date)}
            {"\n"}
            {event.location}
          </p>
          <h1>{event.name}</h1>
          <p>{event.description}</p>
          {event.perks.length > 0 && (
            <ul className="tags">
              {event.perks.map((perk) => (
                <li key={perk}>{perk}</li>
              ))}
            </ul>
          )}
          {isOver && <b>It&apos;s over. {count} went.</b>}
          {!isOver && user && (
            <GoingButton
              id={id}
              isGoing={event.rsvps.includes(user.id)}
              count={count}
            />
          )}
          {!isOver && !user && (
            <div className="row">
              <a className="button big" href={SIGN_IN_PATH}>
                Sign in to say you&apos;re going
              </a>
              <b>{count} going</b>
            </div>
          )}
          {can(user, PERMISSIONS.editEvents) && (
            <Link className="button plain" href={`/edit/${id}`}>
              Edit
            </Link>
          )}
        </div>
      </section>
      {others.length > 0 && (
        <>
          <section className="band raised">
            <h2 className="title">Also coming up</h2>
          </section>
          <section className="posters">
            {others.map((other) => (
              <EventPoster key={other.id} event={summarize(other)} />
            ))}
          </section>
        </>
      )}
    </>
  );
}
