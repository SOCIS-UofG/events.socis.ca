"use client";

import { motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { Chips } from "@/ui/forms/Chips";
import { type EventSummary, EventPoster } from "@/ui/EventPoster";
import { Header } from "@/ui/Header";

const ORDERS = {
  /** They come from the server in this order. */
  "Up next": () => 0,
  "Most people": (one, other) => other.going - one.going,
  "A to Z": (one, other) => one.name.localeCompare(other.name),
} satisfies Record<string, (one: EventSummary, other: EventSummary) => number>;

type OrderName = keyof typeof ORDERS;

const ORDER_NAMES = Object.keys(ORDERS) as OrderName[];
const SLIDE = { duration: 0.55, ease: [0.2, 0.9, 0.2, 1] as const };

interface EventListProps {
  events: EventSummary[];
  tools?: ReactNode;
}

export function EventList({ events, tools }: EventListProps) {
  const [order, setOrder] = useState<OrderName>("Up next");
  const sorted = [...events].sort(ORDERS[order]);
  const canSort = events.length > 1;

  return (
    <>
      <Header
        word="EVENTS"
        tools={
          <>
            {canSort && (
              <Chips
                label="Sort the events"
                options={ORDER_NAMES}
                picked={order}
                onPick={setOrder}
              />
            )}
            {tools}
          </>
        }
      >
        {events.length > 0
          ? "Here's what's coming up. Everybody's invited."
          : "Nothing's planned yet. Check back soon."}
      </Header>
      <section className="posters">
        {sorted.map((event) => (
          <motion.div key={event.id} layout="position" transition={SLIDE}>
            <EventPoster event={event} />
          </motion.div>
        ))}
      </section>
    </>
  );
}
