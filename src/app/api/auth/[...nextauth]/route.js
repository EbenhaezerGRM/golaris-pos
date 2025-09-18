import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import dbConnect from "@/lib/dbConnect"
import User from "@/models/User"
import bcrypt from 'bcryptjs'

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        await dbConnect()

        const user = await User.findOne({ email: credentials.email })
        if (!user) {
          throw new Error("No user found with this email.")
        }

        const isValid = await bcrypt.compare(credentials.password, user.password)
        if (!isValid) {
          throw new Error("Incorrect password.")
        }

        // Return object yang akan di-encode di JWT
        return { 
          id: user._id, 
          name: user.name, 
          email: user.email, 
          role: user.role,
          subscription: user.subscription
        }
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      // Saat login, tambahkan role dan id ke token
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.subscription = user.subscription;
      }
      return token
    },
    async session({ session, token }) {
      // Kirim properti dari token ke session client-side
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.subscription = token.subscription;
      }
      return session
    }
  },
  pages: {
    signIn: '/login', // Arahkan ke halaman login kustom
  },
  secret: process.env.NEXTAUTH_SECRET,
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }