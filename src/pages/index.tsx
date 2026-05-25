import { EventCard } from "@/entities/event";
import { JoinEventButton } from "@/features/join-event";
import { LeaveEventButton } from "@/features/leave-event";
import { trpc } from "@/shared/api";
import { useSession } from "next-auth/react";

export default function Home() {
  const session = useSession();
  const { data, refetch } = trpc.event.findMany.useQuery();

  const getAction = (event: {
    id: number;
    isJoined: boolean;
    isOwner: boolean;
  }) => {
    if (session.status !== "authenticated" || event.isOwner) {
      return null;
    }

    if (event.isJoined) {
      return <LeaveEventButton eventId={event.id} onSuccess={refetch} />;
    }

    return <JoinEventButton eventId={event.id} onSuccess={refetch} />;
  };

  return (
    <ul>
      {data?.map((event) => (
        <li key={event.id} className="mb-6">
          <EventCard {...event} action={getAction(event)} />
        </li>
      ))}
    </ul>
  );
}
