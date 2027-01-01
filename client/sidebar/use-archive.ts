import { usePaseo, type WorkspaceRef } from "@getpaseo/plugin/client";
import { useToast } from "@getpaseo/plugin/client/ui";
import { useState } from "react";

export function useArchive(reference: WorkspaceRef, title: string) {
  const paseo = usePaseo();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [warnings, setWarnings] = useState<string[]>([]);

  async function archive(options?: { force: boolean }) {
    setWarnings([]);
    setPending(true);
    try {
      const result = await paseo.workspaces.ref(reference).archive(options);
      if (result.warnings?.length) {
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
