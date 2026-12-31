import { type Metadata } from "next";
import { db } from "@/server/db";
import { getLinks } from "@/server/siteLinks";
import { getUser } from "@/server/session";
import { Header } from "@/ui/Header";
import { MemberCard } from "@/ui/MemberCard";
import { SignInFirst } from "@/ui/notices";
import { isUpload } from "@/ui/picture";
import { SERM_APPROVED } from "@/ui/roles";

export const metadata: Metadata = { title: "Next steps" };

export default async function NextStepsPage() {
  const user = await getUser();

  if (!user) {
    return <SignInFirst site="events" />;
  }

  const links = await getLinks();
  const approved = await db.user.findMany({
    where: { roles: { has: SERM_APPROVED } },
    select: { id: true, name: true, email: true, image: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <Header
        word="POSTED"
        tools={
          <>
            <a className="button big" href={links.questionnaire}>
              Planning questionnaire
            </a>
            <a className="button big plain" href={links.steps}>
              Planning steps
            </a>
          </>
        }
      >
        {"Your event's up. Now get it approved."}
      </Header>
      <section className="band raised">
        <h2 className="title">Who can submit it</h2>
        <div className="grid four">
          {approved.map(({ id, name, email, image }) => (
            <a key={id} href={`mailto:${email}`} title={`Email ${name}`}>
              <MemberCard
                name={name}
                note={SERM_APPROVED}
                photo={isUpload(image) ? image : undefined}
              />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
