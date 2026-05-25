import { z } from "zod";

export const CreateEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  date: z.coerce.date(),
});

export type CreateEventSchema = z.infer<typeof CreateEventSchema>;

export const EventIdSchema = z.object({
  id: z.number().int().positive(),
});

export const JoinEventSchema = EventIdSchema;
export const LeaveEventSchema = EventIdSchema;
export const UpdateEventSchema = EventIdSchema.merge(CreateEventSchema);

export type UpdateEventSchema = z.infer<typeof UpdateEventSchema>;
