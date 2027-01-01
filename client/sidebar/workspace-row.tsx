import { useWorkspace, usePaseo, type WorkspaceRef } from "@getpaseo/plugin/client";
import { useToast } from "@getpaseo/plugin/client/ui";
import { useState } from "react";
import { Text } from "react-native";
import { displayTitle } from "../model/ordering";
import { STATUS } from "../model/status";
import { ConfirmModal } from "../ui/confirm-modal";
import { DecorativeIcon } from "../ui/decorative-icon";
import { currentItemProps } from "../web";
import { useSidebar } from "./context";
import { Row, type RowAction } from "./row";
import { StatusIcon } from "./row-content";
import { useArchive } from "./use-archive";

function usePin(reference: WorkspaceRef, title: string) {
  const paseo = usePaseo();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  async function setPinned(pinned: boolean) {
    setPending(true);
    try {
      await paseo.workspaces.ref(reference).setPinned(pinned);
    } catch (error) {
      console.warn("Pin change failed", error);
      toast.error(`Couldn't ${pinned ? "pin" : "unpin"} "${title}". Try again.`);
    } finally {
      setPending(false);
    }
  }
  return { pending, setPinned };
}

export function WorkspaceRow({
  reference,
  inPinned = false,
}: {
  reference: WorkspaceRef;
  inPinned?: boolean;
}) {
  const { theme, metrics, navigation, activeWorkspaceKey } = useSidebar();
  const workspace = useWorkspace(reference, (snapshot) => ({
    title: displayTitle(snapshot),
    indicator: snapshot.indicator,
    archiving: Boolean(snapshot.archivingAt),
    projectName: snapshot.project ? snapshot.projectDisplayName : null,
  }));
  const pin = usePin(reference, workspace?.title ?? "");
  const archiver = useArchive(reference, workspace?.title ?? "", workspace !== null);
  if (!workspace) return null;
  const { title, indicator, archiving } = workspace;
  const projectName = workspace.projectName ?? "No project";
  const active = reference.key === activeWorkspaceKey;
  const description = archiving ? "archiving" : STATUS[indicator].spoken;
  const actions: RowAction[] = [
    {
      icon: inPinned ? "PinOff" : "Pin",
      label: `${inPinned ? "Unpin" : "Pin"} ${title}`,
      pending: pin.pending,
      onPress: () => void pin.setPinned(!inPinned),
    },
    {
      icon: "Archive",
      label: `Archive ${title}`,
      pending: archiver.pending,
      onPress: () => void archiver.archive(),
    },
  ];
  return (
    <>
      <Row
        label={[title, description, ...(inPinned ? [projectName] : [])].join(", ")}
        {...currentItemProps(active)}
        disabled={archiving}
        filled={active}
        marked={active}
        paddingVertical={inPinned ? 4 : 0}
        actions={archiving ? [] : actions}
        status={
          archiving ? (
            <DecorativeIcon name="Archive" size={14} color={theme.colors.foregroundMuted} />
          ) : (
            <StatusIcon indicator={indicator} />
          )
        }
        onPress={() => navigation.openWorkspace(reference)}
      >
        <Text
          numberOfLines={1}
          style={{
            ...metrics.primaryText,
            color: archiving ? theme.colors.foregroundMuted : theme.colors.foreground,
          }}
        >
          {title}
        </Text>
        {inPinned ? (
          <Text
            numberOfLines={1}
            style={{ ...metrics.secondaryText, color: theme.colors.foregroundMuted }}
          >
            {projectName}
          </Text>
        ) : null}
      </Row>
      {archiver.warnings.length > 0 ? (
        <ConfirmModal
          open
          title={`Archive "${title}"?`}
          body={archiver.warnings.join("\n")}
          confirmLabel="Archive anyway"
          onConfirm={() => void archiver.archiveAnyway()}
          onClose={archiver.cancel}
          theme={theme}
          compact={metrics.compact}
        />
      ) : null}
    </>
  );
}
