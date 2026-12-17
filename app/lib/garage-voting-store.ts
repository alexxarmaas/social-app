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

export async function garageBallot(ids:string[],userId?:string){
  const {key,date}=currentVoteWeek();
  try{
    const [rows,vote]=await Promise.all([
      prisma.carWeeklyVote.groupBy({by:["carId"],where:{weekStart:date,carId:{in:ids}},_count:{carId:true}}),
      userId?prisma.carWeeklyVote.findUnique({where:{userId_weekStart:{userId,weekStart:date}},select:{carId:true}}):null
    ]);
    return {week:key,counts:new Map(rows.map(r=>[r.carId,r._count.carId])),selected:vote?.carId??null};
  }catch{return null;}
}

export type Finish={week:string;carId:string;ownerId:string|null;votes:number;leaders:number};
export async function pastResults(ownerId:string|null=null,carId:string|null=null){
  const {date}=currentVoteWeek();
  return prisma.$queryRaw<Finish[]>`
    WITH leaders AS (
      SELECT *,rank() OVER (PARTITION BY "weekStart" ORDER BY votes DESC) AS place
      FROM public."GarageResult" WHERE "weekStart"<${date} AND votes>0
    ), finals AS (
      SELECT *,count(*) OVER (PARTITION BY "weekStart")::int AS leaders,
        row_number() OVER (PARTITION BY "weekStart" ORDER BY "carId") AS n
      FROM leaders WHERE place=1
    )
    SELECT to_char("weekStart",'YYYY-MM-DD') AS week,"carId","ownerId",votes,leaders
    FROM finals WHERE n=1 AND (${ownerId}::text IS NULL OR (leaders=1 AND "ownerId"=${ownerId}))
    AND (${carId}::text IS NULL OR (leaders=1 AND "carId"=${carId}))
    ORDER BY "weekStart" DESC`;
}
