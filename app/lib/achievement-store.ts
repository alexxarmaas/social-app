import "server-only";
import {prisma} from "@/app/lib/prisma";
export async function publicAchievementCounts(userId:string,socialEnabled:boolean){
 // Never count private project history or pending posts/memberships.
 const [changes,clubs,posts]=await Promise.all([
 prisma.carProjectEntry.count({where:{isPublic:true,car:{ownerId:userId}}}).catch(()=>0),
 prisma.clubMember.count({where:{userId,status:"approved"}}).catch(()=>0),
 socialEnabled?prisma.post.count({where:{authorId:userId,status:"published",clubId:null}}).catch(()=>0):Promise.resolve(0)
 ]);
 return {publicChanges:changes,clubs,publishedPosts:posts};
}
