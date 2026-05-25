import {
  CreateEventSchema,
  EventIdSchema,
  JoinEventSchema,
  LeaveEventSchema,
  UpdateEventSchema,
} from "@/shared/api";
import { prisma } from "../db";
import { isAuth, procedure, router } from "../trpc";
import { TRPCError } from "@trpc/server";

export const eventRouter = router({
  findMany: procedure.query(async ({ ctx: { user } }) => {
    const events = await prisma.event.findMany({
      include: {
        participations: true,
      },
    });

    return events.map(({ participations, ...event }) => ({
      ...event,
      isJoined: participations.some(({ userId }) => userId === user?.id),
      isOwner: event.authorId === user?.id,
    }));
  }),
  findUnique: procedure
    .input(EventIdSchema)
    .query(async ({ input, ctx: { user } }) => {
      const event = await prisma.event.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          authorId: true,
          title: true,
          description: true,
          date: true,
          participations: {
            select: {
              user: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });

      if (!event) {
        return null;
      }

      const { authorId, ...eventData } = event;

      return {
        ...eventData,
        isOwner: authorId === user?.id,
      };
    }),
  create: procedure
    .input(CreateEventSchema)
    .use(isAuth)
    .mutation(({ input, ctx: { user } }) => {
      return prisma.event.create({
        data: {
          authorId: user.id,
          ...input,
        },
      });
    }),
  join: procedure
    .input(JoinEventSchema)
    .use(isAuth)
    .mutation(({ input, ctx: { user } }) => {
      return prisma.participation.create({
        data: {
          eventId: input.id,
          userId: user.id,
        },
      });
    }),
  leave: procedure
    .input(LeaveEventSchema)
    .use(isAuth)
    .mutation(async ({ input, ctx: { user } }) => {
      const event = await prisma.event.findUnique({
        where: { id: input.id },
        select: { authorId: true },
      });

      if (!event) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      if (event.authorId === user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      return prisma.participation.deleteMany({
        where: {
          eventId: input.id,
          userId: user.id,
        },
      });
    }),
  update: procedure
    .input(UpdateEventSchema)
    .use(isAuth)
    .mutation(async ({ input, ctx: { user } }) => {
      const event = await prisma.event.findUnique({
        where: { id: input.id },
        select: { authorId: true },
      });

      if (!event) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      if (event.authorId !== user.id) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      return prisma.event.update({
        where: { id: input.id },
        data: {
          title: input.title,
          description: input.description,
          date: input.date,
        },
      });
    }),
});
