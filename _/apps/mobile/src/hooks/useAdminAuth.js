import { ADMIN_EMAIL } from "@/utils/adminConstants";

export function useAdminAuth(auth, isReady) {
  const needsSignIn = isReady ? !auth : false;

  const signedInEmailRaw =
    typeof auth?.user?.email === "string" ? auth.user.email : "";
  const signedInEmail = signedInEmailRaw.trim().toLowerCase();
  const isAdmin = isReady && !!auth && signedInEmail === ADMIN_EMAIL;
  const showNotAuthorized = isReady && !!auth && !isAdmin;

  return {
    needsSignIn,
    signedInEmail: signedInEmailRaw,
    isAdmin,
    showNotAuthorized,
  };
}
