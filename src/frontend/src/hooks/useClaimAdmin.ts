import { useEffect, useRef } from "react";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

/**
 * Calls `claimAdminIfFirst()` once per login session when the user is authenticated.
 * This allows the first person to log in to automatically become admin.
 * Errors are handled silently — if the user is already registered, it's a no-op.
 */
export function useClaimAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const hasClaimed = useRef(false);
  const lastPrincipal = useRef<string | null>(null);

  useEffect(() => {
    if (!identity || !actor || isFetching) return;

    const principal = identity.getPrincipal().toString();

    // Reset if the identity changed (e.g. user logged out and back in as someone else)
    if (lastPrincipal.current !== principal) {
      hasClaimed.current = false;
      lastPrincipal.current = principal;
    }

    if (hasClaimed.current) return;

    hasClaimed.current = true;

    actor.claimAdminIfFirst().catch(() => {
      // Silently ignore errors — user may already be registered or not first
    });
  }, [identity, actor, isFetching]);
}
