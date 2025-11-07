import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'

import type { AuthOptions } from 'next-auth'

export const authConfig: AuthOptions = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  pages: {
    signIn: '/auth/login',
    error: '/auth/error', // ?error= message
  },

  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as string
        session.user.name = token.name
        session.user.email = token.email
        session.user.image = token.picture
      }
      return session
    },

      async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role ?? 'USER'
      }
      return token
    },
  },
}

// Export NextAuth handler for both GET & POST
const handler = NextAuth(authConfig)
export { handler as GET, handler as POST }
