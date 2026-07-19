import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

// Intercept visualize route for authentication gate checks
export const config = {
  matcher: ["/visualize"],
};
