import { useSettings } from "@getpaseo/plugin/client";
import { useToast } from "@getpaseo/plugin/client/ui";
import { useEffect, useSyncExternalStore } from "react";
import { collapsedSettings } from "../../shared/settings";
import { createCollapseStore } from "../model/collapse-store";

const store = createCollapseStore();
let reportedSaveFailure = false;

export function useCollapsedSections() {
  const settings = useSettings(collapsedSettings);
  const toast = useToast();
  const unsaved = useSyncExternalStore(store.subscribe, store.unsavedClosed, store.unsavedClosed);

  useEffect(() => {
    if (settings.status !== "ready") {
      store.sync(null);
      return;
    }
    store.sync({
      closed: settings.values.closed,
      revision: settings.revision,
      save: (closed, revision) => settings.save({ closed }, revision),
      onSaveFailed: () => {
        void settings.reload();
        if (reportedSaveFailure) return;
        reportedSaveFailure = true;
        toast.error("Couldn't save which sections are closed.");
      },
    });
  }, [settings, toast]);

  const closed = unsaved ?? (settings.status === "ready" ? settings.values.closed : []);
  return {
    loading: settings.status === "loading",
    isOpen: (section: string) => !closed.includes(section),
    toggle: store.toggle,
  };
}
