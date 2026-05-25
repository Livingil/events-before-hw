import { CreateEventForm } from "@/features/create-event";
import { UpdateEventSchema, trpc } from "@/shared/api";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";

export default function EditEvent() {
  const router = useRouter();
  const session = useSession();
  const eventId = Number(router.query.id);

  const { data, isLoading } = trpc.event.findUnique.useQuery(
    { id: eventId },
    { enabled: Number.isFinite(eventId) }
  );

  const { mutate, isLoading: isUpdating } = trpc.event.update.useMutation({
    onSuccess: (event) => {
      router.push(`/events/${event.id}`);
    },
  });

  const handleSubmit = (formData: Omit<UpdateEventSchema, "id">) => {
    mutate({
      id: eventId,
      ...formData,
    });
  };

  if (!Number.isFinite(eventId) || isLoading || session.status === "loading") {
    return "Loading...";
  }

  if (session.status !== "authenticated") {
    return "Forbidden";
  }

  if (!data) {
    return "No data";
  }

  if (!data.isOwner) {
    return "Forbidden";
  }

  return (
    <CreateEventForm
      onSubmit={handleSubmit}
      onCancel={() => router.push(`/events/${eventId}`)}
      initialValues={{
        title: data.title,
        description: data.description,
        date: data.date,
      }}
      submitText="Сохранить"
      isSubmitting={isUpdating}
    />
  );
}
