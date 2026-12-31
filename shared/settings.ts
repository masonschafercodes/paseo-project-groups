import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

const groupSchema = z.object({ id: z.string(), name: z.string() });

export const groupSettings = defineSettings({
  id: "groups",
  scope: "host",
  version: 1,
  schema: z.object({
    groups: z.array(groupSchema).default([]),
    assignments: z.record(z.string(), z.string()).default({}),
  }),
});

export const collapsedSettings = defineSettings({
  id: "collapsed",
  scope: "device",
  version: 1,
  schema: z.object({ closed: z.array(z.string()).default([]) }),
});

export type Group = z.infer<typeof groupSchema>;
export type GroupDocument = z.infer<typeof groupSettings.schema>;
