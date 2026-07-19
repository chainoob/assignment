import { signIn, signOut, getSession } from "next-auth/react";

export interface UserSession {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export const authService = {
  /**
   * Retrieves the current user session on the client side.
   */
  async getCurrentUserSession(): Promise<UserSession | null> {
    try {
      const session = await getSession();
      return session?.user || null;
    } catch (error) {
      console.error("Failed to retrieve current user session:", error);
      return null;
    }
  },

  /**
   * Initiates Google OAuth Sign-In flow.
   */
  async loginWithGoogle(): Promise<void> {
    try {
      await signIn("google", { callbackUrl: "/visualize" });
    } catch (error) {
      console.error("Google OAuth login error:", error);
      throw error;
    }
  },

  /**
   * Initiates local credentials development login flow.
   */
  async loginWithCredentials(username: string): Promise<void> {
    try {
      await signIn("credentials", {
        username,
        password: "password",
        callbackUrl: "/visualize"
      });
    } catch (error) {
      console.error("Credentials login error:", error);
      throw error;
    }
  },

  /**
   * Terminates active session and signs user out.
   */
  async logout(): Promise<void> {
    try {
      await signOut({ callbackUrl: "/login" });
    } catch (error) {
      console.error("Logout error:", error);
      throw error;
    }
  }
};
