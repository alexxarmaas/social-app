import "server-only";
import { matchesRanking, type rankingFilters } from "./garage-ranking";
import { prisma } from "@/app/lib/prisma";
import { currentVoteWeek, voterEligible } from "@/app/lib/garage-voting";
import { safeCarImage } from "@/app/lib/community";
export function garageVotingEnabled() {
  return process.env.COMMUNITY_GARAGE_VOTING_ENABLED === "true";
}
export async function garageVoteStatus(carId: string, userId?: string) {
  const { key, date } = currentVoteWeek();
  try {
    const [count, vote, account] = await Promise.all([
      prisma.carWeeklyVote.count({ where: { carId, weekStart: date } }),
      userId
        ? prisma.carWeeklyVote.findUnique({
            where: { userId_weekStart: { userId, weekStart: date } },
            select: { carId: true },
          })
        : Promise.resolve(null),
      userId
        ? prisma.user.findUnique({
            where: { id: userId },
            select: { verificationRequired: true, emailVerifiedAt: true },
          })
        : Promise.resolve(null),
    ]);
    return {
      ready: true,
      week: key,
      count,
      selected: vote?.carId === carId,
      hasVote: Boolean(vote),
      eligible: voterEligible(account),
    };
  } catch {
    return {
      ready: false,
      week: key,
      count: 0,
      selected: false,
      hasVote: false,
      eligible: false,
    };
  }
}
const carSelect = {
  id: true,
  make: true,
  model: true,
  year: true,
  horsepower: true,
  engine: true,
  imageUrl: true,
  owner: { select: { username: true, name: true, location: true } },
} as const;
export async function garageWeeklyResults(
  filters: ReturnType<typeof rankingFilters>,
) {
  const { key, date } = currentVoteWeek();
  try {
    const rows = await prisma.carWeeklyVote.groupBy({
      by: ["carId"],
      where: { weekStart: date, car: { imageUrl: { not: null } } },
      _count: { carId: true },
      orderBy: [{ _count: { carId: "desc" } }, { carId: "asc" }],
    });
    const cars = await prisma.car.findMany({
      where: { id: { in: rows.map((r) => r.carId) } },
      select: carSelect,
    });
    const byId = new Map(cars.map((c) => [c.id, c]));
    const entries = rows
      .flatMap((r) => {
        const car = byId.get(r.carId);
        return car && safeCarImage(car.imageUrl) && matchesRanking(car, filters)
          ? [{ car, votes: r._count.carId }]
          : [];
      })
      .slice(0, 12);
    return { ready: true, week: key, entries };
  } catch {
    return { ready: false, week: key, entries: [] };
  }
}
