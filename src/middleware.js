export { default } from "next-auth/middleware"

export const config = { 
    matcher: [
        "/dashboard/:path*", // Lindungi semua rute di bawah /dashboard
    ] 
};