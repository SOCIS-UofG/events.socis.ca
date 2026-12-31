import { type Metadata, type Viewport } from "next";
import { type ReactNode } from "react";
import { getLinks } from "@/server/siteLinks";
import { getUser } from "@/server/session";
import { Shell } from "@/ui/Shell";
import { SITES } from "@/ui/sites";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export const metadata: Metadata = {
  metadataBase: new URL(SITES.events),
  title: { default: "Events | SOCIS", template: "%s | SOCIS" },
  description:
    "What's coming up at SOCIS, the computer science society at the University of Guelph.",
  openGraph: { siteName: "SOCIS", type: "website" },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [user, links] = await Promise.all([getUser(), getLinks()]);

  return (
    <Shell site="events" links={links} isSignedIn={user !== null}>
      {children}
    </Shell>
  );
}
