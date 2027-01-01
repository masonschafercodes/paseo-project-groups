# Project Groups: design spec (v1)

A Paseo sidebar view showing group → project → workspace, plus a settings screen for editing groups.
Target: Paseo 0.23.2. `[U1]`–`[U8]` mark behaviour not confirmed in the docs or SDK types; see section 9.

## 1. The idea

**One status column on the right edge.** The sidebar is glanced at to answer "what needs me?". Every status, at every level, sits in the same right-hand column. An open section shows status on its children; a closed section shows its most urgent status itself. Nothing that needs attention is hidden by collapsing.

Hierarchy comes from type and the project icon, not deep indentation, so workspace titles keep their width.

```text
│ Pinned                              │
│     Fix checkout rounding       (!) │  needs input
│     storefront                      │
│─────────────────────────────────────│
│ Client work ›                 2 (✓) │  closed: 2 ready to review
│─────────────────────────────────────│
│ Open source ⌄                       │
│ [d] docs-site                    +  │  empty project
│ [m] markdown-kit ⌄                  │
│▌    Support nested task lists…  (◌) │  active, working
│     Add footnote syntax             │  done: no glyph
│ [t] tiny-charts ›               (×) │  closed: one failed
│─────────────────────────────────────│
│ General ⌄                           │
│ [D] dotfiles ⌄                      │
│     Tidy shell aliases          (◌) │
│ [▫] No project ⌄                    │
│     Weekend ideas                   │
│                                     │
│ ⚙  Edit groups                      │
```

## 2. Names and registration

| Thing | Value |
| --- | --- |
| Sidebar view title (Settings → Sidebar) | `Project groups` |
| Sidebar view description | `Group related projects above their workspaces.` |
| Settings screen title / icon | `Groups` / `FolderTree` |

Installing the plugin does not select the view. The user selects it in Settings → Sidebar.

## 3. Content rules

### Order

| Level | Order |
| --- | --- |
| Sections | Pinned, then groups in saved order, then General. General is always last. |
| Projects | `displayName`, case-insensitive A–Z. "No project" is last in General. |
| Workspaces | `createdAt` newest first; null dates last; ties by displayed title, then `id`. |
| Pinned | `pinnedAt` oldest first, so a new pin joins at the bottom. |

Status and activity never reorder rows. Rows must stay where the user last clicked them.

### Membership

- A project belongs to its assigned group. If it has no assignment, or its group no longer exists, it belongs to General.
- A workspace with `project: null` goes under "No project" in General. Hide "No project" when it has no rows.
- A pinned workspace appears **only** in Pinned, not also under its project.
- Hide workspaces with `background: true`, as Paseo does by default. Exception: show one while it is the active workspace.
- Displayed title is `title ?? name`. If both are blank: `Untitled workspace`.
- Hide General when it has no projects and no unpinned workspaces. Hide Pinned when it has no rows.
- Keep assignments for projects that are not currently listed. Their host may only be offline.

### Status

Use `indicator`, never `status`. Icons are Lucide names drawn with `Icon`, size 14. Only `running` moves.

| `indicator` | Icon | Colour | Spoken text | Rollup priority |
| --- | --- | --- | --- | --- |
| `needs_input` | `CircleAlert` | `statusWarning` | needs input | 1 |
| `failed` | `CircleX` | `statusDanger` | failed | 2 |
| `attention` | `CircleCheck` | `statusSuccess` | ready to review | 3 |
| `running` | `LoaderCircle` | `accent` | working | 4 |
| `waiting` | `Clock` | `foregroundMuted` | waiting | 5 |
| `done` | none | none | done | none |

Shapes differ, so meaning never depends on colour alone. `running` turns once per second, on rows and on closed sections, and stays still when the device asks for reduced motion.

### Rollup on a closed section

- A closed group or project shows the icon of its highest-priority indicator, from all visible workspaces inside it at any depth.
- Show the number of workspaces with **that** indicator to the left of the icon when it is 2 or more. Cap at `99+`.
- If everything is `done`, show nothing.
- An open section shows no rollup. A closed project inside an open group shows its own.
- Pinned workspaces are excluded from rollups because they are always visible above.

## 4. Sidebar layout

Use one vertical `ScrollView`. Leave the root background transparent so Paseo's sidebar colour shows. Bottom content padding is 12.

### Shared metrics

| Item | Value |
| --- | --- |
| Row height | minimum 32; minimum 44 when `layout.compact` |
| Horizontal padding | 12 |
| Leading slot (project icon) | 16 wide, at x = 12 |
| Project and workspace text | starts at x = 36 (slot + gap 8) |
| Group and Pinned text | starts at x = 12 |
| Status slot | 16 wide, right edge 12 from the sidebar edge; always reserved |
| Action slot (pin, archive, +) | 24 wide each, directly left of the status slot; takes space only while showing |
| Primary text | size `P = theme.fontSize?.base ?? 14`, line height `P + 6` |
| Secondary text | size `S = theme.fontSize?.sm ?? 12`, line height `S + 4` |

Heights are minimums. Never fix a row height, so larger interface font settings still fit.
The project and workspace text column shrinks (`flex: 1, minWidth: 0`); slots do not. All text is one line with tail truncation.

### Row anatomy

| Row | Leading | Text | Right side |
| --- | --- | --- | --- |
| Group | none | Name, secondary size, weight 600, `foregroundMuted`; 4 gap; chevron 12 | rollup |
| Project | `ProjectIcon` 16 | Name, primary, weight 600, `foreground`; 4 gap; chevron 12 | + button, rollup |
| "No project" | `Folder` 16, `foregroundMuted` | `No project`, as a project name; chevron | rollup only |
| Workspace | empty slot | Title, primary, weight 400, `foreground` | pin and archive buttons, status |
| Pinned workspace | empty slot | Title, then second line: project name or `No project`, secondary, `foregroundMuted` | unpin and archive buttons, status |
| Pinned heading | none | `Pinned`, same as a group, no chevron, not pressable | none |

- Chevron: `ChevronDown` open, `ChevronRight` closed, `foregroundMuted`, always visible. It follows the name and never truncates; the name shrinks instead.
- Pinned rows have 4 vertical padding around their two lines.
- Rollup count: secondary size, `foregroundMuted`, 4 left of the icon. When the + button shows, the count sits left of the +.
- Every group after the first section has a 1px `border` line above it, full width, with 8 above and 4 below.

### Interaction states

| State | Appearance |
| --- | --- |
| Rest | no fill |
| Hover | `surface2` fill; reveal the row's action button |
| Pressed | `surface2` fill, content opacity 0.7 |
| Active workspace | `surface2` fill **and** a 2px `accent` bar on the left edge, full row height |
| Closed section containing the active workspace | the same 2px `accent` bar, no fill |
| Keyboard focus | visible ring in `accent`, inset so it is not clipped; reveal the action button [U2] |
| Archiving (`archivingAt` set) | title `foregroundMuted`, disabled, no pin button; status slot shows `Archive` icon, muted |

- Position the accent bar absolutely so it never shifts text.
- Navigating to a workspace never opens a closed section by itself. The bar shows where it is.
- No layout animation. Sections open and close instantly.

### Presses

| Target | Result |
| --- | --- |
| Group row, "No project" row | open or close |
| Project row with unpinned workspaces | open or close |
| Project row with none | `openProject` (new workspace flow) |
| + on a project | `openProject` |
| Workspace row | `openWorkspace` |
| Pin / unpin | `setPinned(true / false)` |
| Archive | `archive()` without force. For 800 ms after an archived row disappears, ignore every press on sidebar rows and their buttons, so the second click of a double click can't press whatever slides into its place. If the host returns warnings, nothing has changed: list them in a dialog titled `Archive "{title}"?` with `Cancel` and `Archive anyway`, which archives with force. |
| Edit groups | `client.openSettings("groups")`, then `dismiss()` |

- The row and its action button are **sibling** pressables. Never nest one inside the other: it is invalid on web and breaks keyboard use.
- Track hover with `onHoverIn`/`onHoverOut` on both siblings, so the button stays visible as the pointer moves onto it.
- Keep action buttons mounted and focusable at rest with opacity 0, so Tab can reach them. They ignore the pointer until they show, so a tap can't archive by accident. Showing them may shorten the title but never moves it.
- When `layout.compact` is true or `layout.platform` is not `web`, action buttons are always visible and 44 wide.

Action icons, size 14, `foregroundMuted`, `foreground` on hover: `Plus` (new workspace), `Pin` (pin), `PinOff` (unpin), `Archive` (archive).

### Keyboard

- Tab order is visual order: row, then its action, then the next row, ending at Edit groups.
- Enter and Space activate. Closed children are unmounted, so they are not tab stops.
- Focus stays on the header after opening or closing it.
- No custom shortcuts. Paseo activates no action scope for sidebar views.

### Empty projects and groups

| Case | Appearance |
| --- | --- |
| Project with no unpinned workspaces | One row, name `foregroundMuted`, no chevron, + always visible |
| Custom group with no projects | Header stays, collapsible. Open: one muted row at x = 36, `Add projects…`, which opens the editor |

### Long names

Test string: `Detect the runtime version from server config and restart`. It truncates at the tail and never overlaps the action or status slots. There is no tooltip, because the SDK has none. The full name is always in the accessible label.

## 5. Sidebar system states

**Rule: a grouping problem must never block navigation.** Notices sit at the top of the scroll content: 12 padding, primary text, wrapping, with text buttons below in `foreground`, weight 600, minimum height 28 (44 compact).

| State | Appearance and copy |
| --- | --- |
| Group or collapse settings `loading` | Only `Loading groups…`, muted. Do not draw default groups first. |
| Group settings `error` | Notice: `Couldn't load your groups. Showing projects without them.` Button: `Try again` → `reload()`. Below: Pinned, then all projects and "No project" as a flat list. |
| Group settings `invalid` | Notice: `Your saved groups can't be read. Showing projects without them.` Buttons: `Try again` → `reload()`; `Open group settings`. Same flat list. |
| Collapse settings `error` or `invalid` | No notice. Everything starts open; toggles work in memory until restart. |
| No projects or workspaces, a host `connecting` or `idle` | `Connecting…`, muted |
| No projects or workspaces, every host `offline` or `error` | `Host offline. Projects appear here when it reconnects.` |
| No projects or workspaces, a host `online` | `Loading projects…` for up to 2 seconds, then `No projects yet. Add a project in Paseo to see it here.` [U3] |
| No hosts | `No host connected.` |
| Pin fails | Toast error: `Couldn't pin "{title}". Try again.` The row does not move. |
| Unpin fails | Toast error: `Couldn't unpin "{title}". Try again.` |
| Archived | Toast: `Archived "{title}".` |
| Archive fails | Toast error: `Couldn't archive "{title}". Try again.` |
| Collapse save fails | Keep the new state on screen. Toast error, once per app session: `Couldn't save which sections are closed.` |
| View throws | Paseo's own placeholder with "Use default view". Nothing to build. |

- `Edit groups` shows in every state except loading. It is the last row: `Settings2` icon 16 in the leading slot, label at x = 36, both `foregroundMuted`.
- While a pin request runs, disable that button at opacity 0.5. Move the row only when the snapshot's `pinnedAt` changes.
- Collapse toggles update the screen immediately. Save one at a time, always the latest state, using the newest revision. Fast toggling must not cause a conflict.

## 6. Group editor

**Location:** the plugin's settings screen. It has room for project paths, it provides Paseo's own form controls, and editing is rare. Sidebar rows stay free of editing controls.

Every change saves immediately; there is no page-level Save button.

```text
Groups
┌───────────────────────────────────────────────────────┐
│ Client work   2 projects             [↑] [↓] [✎] [🗑] │
│ Open source   3 projects             [↑] [↓] [✎] [🗑] │
│ General       Every project that isn't in another     │
│               group. Always last.                     │
│ New group     [ Group name              ]  [ Add ]    │
└───────────────────────────────────────────────────────┘
Projects
┌───────────────────────────────────────────────────────┐
│ dotfiles      C:\Projects\dotfiles    [General     ▾] │
│ storefront    C:\Projects\storefront  [Client work ▾] │
└───────────────────────────────────────────────────────┘
```

### Groups section

`SettingsSection title="Groups"` with one `SettingsCard`. Each group is a `SettingsRow`: label = name, hint = project count, children = the controls. General has the hint above and no controls.

- Count copy: `No projects`, `1 project`, `{n} projects`. Count only currently listed projects.
- Controls are icon buttons, 16 icon in a 32 square (44 compact), 4 apart: `ArrowUp`, `ArrowDown`, `Pencil`, `Trash2`. Colour `foregroundMuted`; `foreground` on hover with `surface2` fill.
- ↑ is disabled on the first custom group; ↓ on the last. Disabled is opacity 0.4.
- Moving a group keeps focus on the pressed arrow. If that arrow becomes disabled, focus moves to the other arrow. [U4]

**Create.** `SettingsRow label="New group"` with a UI-kit `TextInput` (placeholder `Group name`) and an `Add` button. Enter submits. The new group goes last among custom groups, above General. On success, clear the field and keep focus in it.

**Rename.** The pencil replaces that row's controls with a text input holding the current name, plus `Save` and `Cancel`. Focus the input. Enter saves. Only one row can be in rename at a time; starting another discards the first draft. An unchanged name closes without saving.

**Delete.**

- Empty group: delete immediately. "Empty" means no stored assignments, including projects not currently listed.
- Otherwise open `Modal`, title `Delete "{name}"?`
  - Body, 1 project: `Its project moves to General. No projects or workspaces are deleted.`
  - Body, more: `Its {n} projects move to General. No projects or workspaces are deleted.`
  - Here `{n}` counts stored assignments.
  - Buttons: `Cancel`, `Delete group` (`statusDanger` text). Cancel comes first in tab order.
- Removing the group and its assignments is one save.

### Name validation

Trim first. Show errors through the row's `error` prop on submit; clear them on the next edit.

| Problem | Copy |
| --- | --- |
| Blank | `Enter a group name.` |
| Over 40 characters | `Use 40 characters or fewer.` |
| Same as another group, ignoring case | `You already have a group called "{name}".` |
| "General", ignoring case | `General is already used for unassigned projects.` |

### Projects section

`SettingsSection title="Projects"` with one `SettingsCard`. One `SettingsSelect` per project, all projects, `displayName` A–Z. They do not reorder when reassigned.

- Label: `displayName`. Hint: `rootPath`. With more than one host: `{host label} · {rootPath}`.
- Options: custom groups in saved order, then `General`.
- Choosing General removes the assignment.
- No projects: one `SettingsRow` with label `No projects yet` and hint `Projects you add in Paseo appear here.`

### Editor states

| State | Appearance and copy |
| --- | --- |
| Loading | `Loading groups…`, muted, in place of both sections |
| Read error | Section `Groups`, `SettingsAction`: label `Couldn't load your groups`, hint = error text, action `Try again` → `reload()` |
| Invalid | Label `Your saved groups can't be read`, hint `Resetting removes every group. Projects and workspaces are not affected.`, action `Reset groups`. Second row: `Read them again`, action `Try again`. |
| Reset confirmation | `Modal` title `Reset groups?`, body `This removes your saved groups and moves every project to General.`, buttons `Cancel`, `Reset groups` (`statusDanger`) |
| Saving | Disable every control. No spinner; saves are short. |
| Save failed | First row of the Groups card, `SettingsAction`: label `Change not saved`, hint = `saveError`, action `Reload groups` → `reload()`. Controls show the last saved values. Create and rename drafts keep their text. A failed delete leaves its modal closed. |
| Changed on another device | The screen updates live. A rename draft stays open; if its group was deleted, close it and toast `That group was deleted on another device.` |

Save against the revision on screen. Do not retry automatically after a failure: it could overwrite a change from another device.

## 7. Saved data

| Document | Scope | Contents |
| --- | --- | --- |
| `groups` | host | ordered custom groups `{ id, name }`; assignments from project to group `id` |
| `collapsed` | device | IDs of closed sections: groups, projects, General, "No project" |

- Group IDs are generated and stable. A rename keeps assignments and closed state.
- Store **closed** sections, so new groups and projects start open.
- General is not stored as a group. It cannot be renamed, moved or deleted.
- Identify projects by `hostId` + `id`, not by name.

There are no groups on first run or after a reset, so every project starts in General.

## 8. Accessibility

| Element | Role | Label |
| --- | --- | --- |
| Group header, open | button, `expanded: true` | `{name} group` |
| Group header, closed | button, `expanded: false` | `{name} group, {n} {spoken status}`; omit the status when there is no rollup |
| Project, open / closed | button, `expanded` | `{name} project`; closed adds `, {n} {spoken status}` |
| "No project", open / closed | button, `expanded` | `No project`; closed adds `, {n} {spoken status}` |
| Project with no unpinned workspaces | button | `New workspace in {name}` |
| + | button | `New workspace in {name}` |
| Workspace | button, `aria-current` when active | `{title}, {spoken status}`; pinned rows add `, {project name}` |
| Archiving workspace | button, `disabled` | `{title}, archiving` |
| Pin / unpin | button | `Pin {title}` / `Unpin {title}` |
| Archive | button | `Archive {title}` |
| Pinned heading | header | `Pinned` |
| Empty group row | button | `Add projects to {name}` |
| Edit groups | button | `Edit groups` |
| Editor icon buttons | button | `Move {name} up`, `Move {name} down`, `Rename {name}`, `Delete {name}` |
| Rename input / create input | text input | `New name for {name}` / `Group name` |

- Icons and chevrons are decorative. Hide them from assistive technology where the prop exists.
- Status text always comes from the "Spoken text" column.
- Contrast comes from the theme's own token pairs. Do not lower opacity on text, except in the disabled and pressed states above.

## 9. Unconfirmed

| # | Assumption | Fallback |
| --- | --- | --- |
| U1 | Resolved in QA: `sm` looked too small beside Paseo's sidebar, so primary text uses `base` and secondary text uses `sm`. | None needed. |
| U2 | The browser focus ring shows on `Pressable` and accepts `outlineColor` and `outlineOffset: -2`. | Draw a 1px inset `accent` border from `onFocus`/`onBlur`, positioned absolutely. |
| U3 | Hooks return empty arrays while data first loads, with no loading flag. The 2-second wait hides that gap. | Lengthen the wait if the empty message flashes at startup. |
| U4 | `Pressable` refs accept `focus()` on desktop. | Leave focus where the platform puts it. |
| U5 | `useToast` works inside a sidebar view. It is documented only as a client UI hook. | Show the same copy as a notice at the top of the list. |
| U6 | Host-scoped `useSettings` works in a sidebar view. The docs say "any contributed component"; the example uses device scope. | None; check this first. |
| U7 | If the plugin runs on several hosts, which installation's groups the view reads. | Install it on one host. |
| U8 | `onHoverIn`/`onHoverOut` fire in the desktop app. | Keep action buttons always visible. |

Confirmed in the 0.23.2 SDK types: the six `indicator` values, `archivingAt`, `layout` and `dismiss()` on sidebar views, and `openSettings` on the client context.

## 10. Later

- Jump to the next workspace that needs attention.
- Assign a project to a group from its sidebar row.
- Arrow-key navigation, drag and drop, sort options, sidebar search.
- Group colours or icons.
- Host names in the sidebar when several hosts have projects with the same name.

## 11. Acceptance checklist

Run in the desktop app in a dark and a light theme unless stated.

**Structure**
1. Settings → Sidebar lists `Project groups`. Selecting it shows the view; selecting the default view restores Paseo's sidebar.
2. On first run there are no custom groups and every project is in General.
3. A workspace without a project is under "No project", last in General.
4. Workspaces are newest first. Sending a prompt or changing status does not move a row.
5. An empty project shows a muted name and a visible +. Pressing the row or + starts a new workspace in that project.

**Status and closed sections**
6. Each of the six indicators shows the specified icon and colour in the right-hand column; `done` shows none.
7. Closing a project with two or more workspaces in its top status shows that icon and the count; opening it removes both.
8. A closed group containing `needs_input` and `failed` shows `needs_input`.
9. The active workspace has a fill and accent bar. Closing its project, then its group, leaves the bar on the closed header.
10. Closed sections stay closed after an app restart and do not change on a second device.
11. Toggling several sections quickly ends in the correct state, on screen and after restart, with no error.

**Actions**
12. Pressing a workspace opens it. On a phone, the sidebar also closes.
13. Hovering a workspace shows the pin button without moving text. Pinning moves the row to Pinned with its project name; unpinning returns it.
14. With the host disconnected, a failed pin shows the specified toast and the row stays put.
15. `Edit groups` opens the Groups settings screen.

**Editor**
16. Create a group: it appears above General in the editor and the sidebar, and its sidebar section shows `Add projects…`.
17. Blank, 41-character, duplicate (different case) and "general" names each show the specified error and save nothing.
18. Rename a group: its projects and closed state are unchanged.
19. Move groups up and down: the sidebar order matches. First ↑ and last ↓ are disabled. General has no controls.
20. Assign a project to another group: it moves in the sidebar with its workspaces.
21. Delete a group with projects: the dialog shows the correct count, Cancel changes nothing, and Delete moves the projects to General. All projects and workspaces still exist.
22. A change on one client appears on a second client of the same host without a reload.
23. A forced save failure shows `Change not saved`, keeps typed text, and shows the last saved values.

**System states**
24. With unreadable saved groups, the sidebar shows the notice and a usable flat list. `Reset groups` asks first, then removes every group.
25. With the group read failing, the sidebar shows the error notice and a usable flat list. `Try again` recovers.
26. At startup, default groups and the empty message never flash before the real content.
27. With no projects or workspaces, the copy matches the host's status (connecting, offline, online).

**Layout and access**
28. At the narrowest and widest sidebar widths, the long test title truncates without touching the action or status slots.
29. At the largest interface font size, no text is clipped.
30. Using only the keyboard: reach every row and action, see focus at each stop, toggle with Enter and Space, and open a workspace.
31. A screen reader or accessibility tree gives the labels in section 8, including expanded, current and disabled states.
32. In a compact layout, rows are at least 44 high and pin and + buttons are visible without hover.
