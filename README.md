<a id="readme-top"></a>

<div align="center">

# Project Groups for Paseo

**One level above projects in the [Paseo](https://paseo.sh) sidebar.**

[![Paseo 0.23.2+](https://img.shields.io/badge/Paseo-0.23.2%2B-2f855a?style=flat-square)](https://paseo.sh)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Report a bug](https://github.com/masonschafercodes/paseo-project-groups/issues/new) ·
[Request a feature](https://github.com/masonschafercodes/paseo-project-groups/issues/new)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="assets/sidebar-light.png">
  <img src="assets/sidebar-dark.png" alt="Paseo sidebar with projects arranged in groups" width="320">
</picture>

</div>

<details>
  <summary>Table of contents</summary>
  <ol>
    <li><a href="#about">About</a></li>
    <li><a href="#getting-started">Getting started</a></li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#limits">Limits</a></li>
    <li><a href="#development">Development</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

## About

Paseo organizes work as project → workspace. When several projects belong together, such as one client's repositories, the sidebar has no way to show it. This plugin adds a sidebar view with a third level: **group → project → workspace**.

- **Assign a project once.** Its workspaces, including new ones, follow it into the group.
- **See what needs you.** Status sits in one column on the right. A closed group or project shows its most urgent status, with a count when several workspaces share it.
- **Rows stay put.** Workspaces are listed newest first and don't move when their status changes.
- **Pin and archive from the row.** Hover a workspace to pin or archive it. Paseo warns you first if archiving would lose work or stop an agent.
- **Nothing gets lost.** Unassigned projects, and workspaces without a project, appear under General.

The plugin runs locally and sends no data to outside services.

## Getting started

### Prerequisites

- Paseo 0.23.2 or newer, for both the app and the daemon
- Plugins turned on in **Settings → Plugins**

Paseo plugins are trusted code and don't run in a sandbox. Read the source before installing any plugin, this one included.

### Installation

1. Install the plugin on the machine that runs your Paseo daemon:

   ```sh
   paseo plugin install github:masonschafercodes/paseo-project-groups
   ```

2. In Paseo, open **Settings → Sidebar** and choose **Project groups**.

To go back, choose the default view in the same place.

## Usage

Press **Edit groups** at the bottom of the sidebar. You start with no groups, so every project is in General.

<img src="assets/editor-dark.png" alt="Group editor with a list of groups and a group picker for each project" width="720">

- **Groups:** add, rename, reorder and delete. Deleting a group moves its projects to General. It never deletes a project or workspace.
- **Projects:** choose a group for each project.

Changes save immediately. Groups are stored on the Paseo host and shared by every device connected to it. Each device remembers which sections it has closed.

## Limits

- If the plugin is installed on several connected hosts, the sidebar uses the groups from only one of them.
- There is no drag and drop, and no "last active" time on workspace rows.
- On the main screens, Paseo reserves Space for voice mute, so use Enter to press sidebar buttons from the keyboard.
- It has been tested in Paseo's web app on Windows. Phones have not been tested.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Development

You need Node.js 22.12 or newer (even-numbered releases).

```sh
git clone https://github.com/masonschafercodes/paseo-project-groups.git
cd paseo-project-groups
npm install
npm run typecheck
npm test
```

Install your working copy by its absolute path, then reload it after each change:

```sh
paseo plugin install /absolute/path/to/paseo-project-groups
paseo plugin reload project-groups
paseo plugin logs project-groups
```

| Path | Contents |
| --- | --- |
| `client/sidebar/` | The sidebar view |
| `client/settings/` | The group editor |
| `client/model/` | Ordering, grouping, status and group edits, with their tests |
| `shared/` | The saved settings documents |
| [`docs/design.md`](docs/design.md) | The design spec and acceptance checklist |

## Roadmap

Ideas, not promises:

- [ ] Jump to the next workspace that needs attention
- [ ] Assign a project to a group from its sidebar row
- [ ] Arrow-key navigation, sorting and search
- [ ] Group colors or icons

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE).

## Acknowledgments

- [Paseo](https://github.com/getpaseo/paseo) and its sidebar view example
- [Best-README-Template](https://github.com/othneildrew/Best-README-Template)

<p align="right">(<a href="#readme-top">back to top</a>)</p>
