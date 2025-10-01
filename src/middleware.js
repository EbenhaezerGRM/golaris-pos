import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    console.log("Middleware running for path:", req.nextUrl.pathname);
    console.log("Session token from middleware:", req.nextauth.token);

    if (req.nextauth.token) {
        return NextResponse.next();
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
        signIn: '/login'
    }
  }
)

export const config = { 
    matcher: [
        "/dashboard/:path*",
    ] 
};