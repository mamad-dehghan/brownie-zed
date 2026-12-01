# Brownie for Zed

A Zed port by [Mamad Dehghan](https://github.com/mamad-dehghan) of [Brownie](https://github.com/gregadro/brownie-theme), the warm salted-caramel VS Code theme by Grega Drofenik. See the [upstream preview site](https://gregadro.github.io/brownie-theme/) for screenshots of all six flavors in VS Code.

Six themes, generated from the upstream palette:

| Flavor | Dark | Light |
| --- | --- | --- |
| Salted Caramel | Brownie | Blondie |
| Berries & Cream | Brownie Berries & Cream | Blondie Berries & Cream |
| Pistachio & Cherry | Brownie Pistachio & Cherry | Blondie Pistachio & Cherry |

## Install

### Local theme

```sh
node build.cjs --install
```

This writes `brownie.json` to your Zed themes folder:

- Windows: `%APPDATA%\Zed\themes`
- macOS / Linux: `~/.config/zed/themes`

Then open the command palette and run **theme selector: toggle**, and pick a Brownie theme. To install by hand, copy `themes/brownie.json` into that folder instead.

### As a dev extension

In Zed: **Extensions → Install Dev Extension**, then select this folder.

## Build

```sh
node build.cjs            # regenerate themes/brownie.json
node build.cjs --install  # regenerate and copy it into Zed's themes folder
```

No dependencies. The only source of truth is `vendor/palette.cjs`, copied from the upstream repo. To pick up palette changes, replace that file with the latest upstream `src/palette.js`, then rebuild.

## Differences from the VS Code theme

Zed has a smaller theme surface and a much smaller set of syntax tokens, so the port is faithful in palette and main token roles, not pixel-identical:

- Zed has no themeable cursor color, rainbow bracket pairs, or minimap.
- VS Code widget-specific colors (menus, quick input, notifications) collapse into Zed's `element` / `elevated_surface` roles.
- TextMate's language-specific rules (Vue directives, per-level JSON keys, CSS special cases) cannot be expressed; those map to general tokens.
- Zed has no status-bar-only foreground color. Brownie keeps the brown-butter bar; Blondie uses a light chrome bar so the dark text stays readable.

## Credits

Zed port: [Mamad Dehghan](https://github.com/mamad-dehghan).

Original theme, palette, and VS Code implementation: [Grega Drofenik](https://github.com/gregadro), MIT licensed. See `LICENSE.md`.

The port code in this repository is released under the same MIT license.
