import { EventDetail } from "@/entities/event";
import { trpc } from "@/shared/api";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";

export default function Event() {
  const router = useRouter();
  const session = useSession();
  const eventId = Number(router.query.id);

  const { data, isLoading } = trpc.event.findUnique.useQuery(
    {
      id: eventId,
    },
    {
      enabled: Number.isFinite(eventId),
    }
  );

  if (!Number.isFinite(eventId) || isLoading) {
    return "Loading...";
  }

  if (!data) {
    return "No data";
  }

  const action =
    session.status === "authenticated" && data.isOwner ? (
      <Link
        href={`/events/${eventId}/edit`}
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500"
      >
        Редактировать событие
      </Link>
    ) : null;

  return <EventDetail {...data} action={action} />;
}
