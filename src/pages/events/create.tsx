import { CreateEventForm } from "@/features/create-event";
import { CreateEventSchema, trpc } from "@/shared/api";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";

export default function CreateEvent() {
  const router = useRouter();
  const session = useSession();

  const { mutate, isLoading } = trpc.event.create.useMutation({
    onSuccess: (data) => {
      router.push(`/events/${data.id}`);
    },
  });

  const handleSubmit = (data: CreateEventSchema) => {
    mutate(data);
  };

  if (session.status === "loading") {
    return "Loading...";
  }

  if (session.status !== "authenticated") {
    return "Forbidden";
  }

  return (
    <CreateEventForm
      onSubmit={handleSubmit}
      onCancel={() => router.push("/")}
      submitText="Создать"
      isSubmitting={isLoading}
    />
  );
}
