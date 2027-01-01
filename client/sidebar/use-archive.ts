import { usePaseo, type WorkspaceRef } from "@getpaseo/plugin/client";
import { useToast } from "@getpaseo/plugin/client/ui";
import { useLayoutEffect, useRef, useState } from "react";

const DOUBLE_CLICK_GUARD_MS = 800;
let ignorePressesUntil = 0;

// When an archived row disappears, the next row slides under the pointer. Without this guard, the
// second click of a double click would archive that row too.
function useGuardAfterRowDisappears(isRowVisible: boolean) {
  const requested = useRef(false);
  useLayoutEffect(() => {
    if (!isRowVisible) return;
    return () => {
      if (requested.current) ignorePressesUntil = Date.now() + DOUBLE_CLICK_GUARD_MS;
    };
  }, [isRowVisible]);
  return requested;
}

export function useArchive(reference: WorkspaceRef, title: string, isRowVisible: boolean) {
  const paseo = usePaseo();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);
  const requested = useGuardAfterRowDisappears(isRowVisible);

  async function archive(options?: { force: boolean }) {
    if (Date.now() < ignorePressesUntil) return;
    requested.current = true;
    setWarnings([]);
    setPending(true);
    try {
      const result = await paseo.workspaces.ref(reference).archive(options);
      if (result.warnings?.length) {
        requested.current = false;
        setWarnings(
          result.warnings.map(({ message, plugin }) =>
            plugin ? `${plugin.name}: ${message}` : message,
          ),
        );
        return;
      }
      if (!result.archivedAt) throw new Error(result.error ?? "The host did not archive it");
      toast.show(`Archived "${title}".`);
    } catch (error) {
      requested.current = false;
      console.warn("Archive failed", error);
      toast.error(`Couldn't archive "${title}". Try again.`);
    } finally {
      setPending(false);
    }
  }

  return {
    pending,
    warnings,
    archive: () => archive(),
    archiveAnyway: () => archive({ force: true }),
    cancel: () => setWarnings([]),
  };
}
