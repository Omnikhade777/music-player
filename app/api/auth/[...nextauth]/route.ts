

import { prismaClient } from "@/app/lib/db";
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  ],
  secret:process.env.NEXTAUTH_SECRET ?? "secret",
  callbacks:{
    async signIn(params){
      if(!params.user.email){
        return false;
      }
      try{
        await prismaClient.user.create({
          data:{
            email:params.user.email,
            provider:"Google"
          }
        })
      }catch(e){
      
      }
      return true;
    },
    async jwt({ token, user }) {
    if (user) {
      const dbUser = await prismaClient.user.findUnique({
        where: { email: user.email! },
        select: { id: true },
      });
      if (dbUser) token.id = dbUser.id;
    }
    return token;
  },
  async session({ session, token }) {
    if (session.user && token.id) {
      //@ts-ignore
      session.user.id = token.id as string;
      //@ts-ignore
      console.log("user id :",session.user.id);
    }
    return session;
  },
  }
});

export { handler as GET, handler as POST }; 
