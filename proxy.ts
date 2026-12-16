import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((request) => {
	if (request.nextUrl.pathname === "/auth/login") return NextResponse.next();
	if (!request.auth) {
		return NextResponse.redirect(new URL("/auth/login", request.url));
	}
});

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images|icons|manifest).*)"],
};
