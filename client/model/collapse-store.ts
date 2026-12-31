export interface CollapsePersistence {
  closed: readonly string[];
  revision: string;
  save(closed: string[], revision: string): Promise<boolean>;
  onSaveFailed(): void;
}

export interface CollapseStore {
  subscribe(listener: () => void): () => void;
  unsavedClosed(): readonly string[] | null;
  sync(persistence: CollapsePersistence | null): void;
  toggle(section: string): void;
}

export function createCollapseStore(): CollapseStore {
  let persistence: CollapsePersistence | null = null;
  let unsaved: readonly string[] | null = null;
  let revisionInUse: string | null = null;
  let isSaving = false;
  let hasFailed = false;
  const listeners = new Set<() => void>();

  function setUnsaved(next: readonly string[] | null) {
    unsaved = next;
    listeners.forEach((listener) => listener());
  }

  async function flush() {
    if (!persistence || !unsaved || isSaving || hasFailed) return;
    if (persistence.revision === revisionInUse) return;
    if (sameMembers(unsaved, persistence.closed)) {
      setUnsaved(null);
      return;
    }
    const { save, revision, onSaveFailed } = persistence;
    isSaving = true;
    revisionInUse = revision;
    const saved = await save([...unsaved], revision);
    isSaving = false;
    if (saved) {
      await flush();
      return;
    }
    hasFailed = true;
    revisionInUse = null;
    onSaveFailed();
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    unsavedClosed: () => unsaved,
    sync(next) {
      persistence = next;
      void flush();
    },
    toggle(section) {
      const closed = unsaved ?? persistence?.closed ?? [];
      hasFailed = false;
      setUnsaved(
        closed.includes(section)
          ? closed.filter((other) => other !== section)
          : [...closed, section],
      );
      void flush();
    },
  };
}

function sameMembers(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((item) => right.includes(item));
}
