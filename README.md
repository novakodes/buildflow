# Buildflow

A WordPress plugin that adds quality-of-life improvements to the [Builderius](https://builderius.io/) visual builder, including resizable sidebar panels, keyboard shortcuts, and canvas context menus.

## Features

### Resizable Sidebars

Drag to resize both the left (structure/inserter) and right (settings) panels. Your preferred widths are saved to localStorage and persist across sessions.

- **Left panel**: Drag the right edge to resize (overcomes the default 340px max-width limit)
- **Right panel**: Drag the left edge to resize
- **Canvas**: Automatically adapts as sidebars are resized

### Keyboard Shortcuts

All shortcuts work from both the structure panel and the canvas. They are disabled when focus is in an input field, textarea, or code editor.

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + S` | Save |
| `Cmd/Ctrl + C` | Copy selected element |
| `Cmd/Ctrl + V` | Paste |
| `Cmd/Ctrl + D` | Duplicate selected element |
| `Cmd/Ctrl + Backspace` | Delete selected element |
| `Cmd/Ctrl + I` | Open inserter and focus search |
| `Cmd/Ctrl + K` | Create component from selected element |
| `Cmd/Ctrl + O` | Open page preview in new tab |
| `Shift + S` | Open Styles tab |
| `Shift + C` | Open Content tab |
| `Shift + +` | Open Styles tab and focus class input |
| `Spacebar` | Toggle fullscreen (hide/show sidebars) |

### Canvas Context Menu

Right-click on any element in the canvas to open the same context menu that appears when right-clicking in the structure panel. The menu appears at your cursor position.

### Image Placeholder

When you add an Image element to the canvas, a placeholder image is automatically displayed until you set an actual image source. The placeholder:

- Shows immediately when an Image element is added
- Is not visible in the image URL input field
- Gets replaced automatically when you set a static or dynamic image
- Works offline (bundled with the plugin)

## Installation

1. Download or clone this repository
2. Copy the `buildflow` folder to `/wp-content/plugins/`
3. Activate the plugin through the WordPress admin panel

## Requirements

- WordPress 5.6+
- PHP 7.4+
- [Builderius](https://builderius.io/) plugin (free or pro)

## How It Works

This plugin works alongside the Builderius builder without modifying its core files. It uses:

- **CSS `!important` overrides** via stylesheet rules to override React's inline styles for sidebar widths
- **MutationObserver** to detect when Builderius collapses/expands panels and disable overrides accordingly
- **Capture-phase event listeners** to intercept keyboard events before browser defaults
- **Builderius hooks API** (`window.Builderius.API.hooks`) for copy/paste operations
- **Context menu simulation** for delete, duplicate, and create component actions

## File Structure

```
buildflow/
├── buildflow.php    # Main plugin file
├── assets/
│   ├── css/
│   │   ├── resizable-sidebars.css # Sidebar resize styles
│   │   └── visual-tweaks.css      # Additional visual tweaks
│   ├── js/
│   │   ├── resizable-sidebars.js  # Sidebar resize logic
│   │   ├── keyboard-shortcuts.js  # Shortcuts & context menu
│   │   └── image-placeholder.js   # Image placeholder logic
│   └── images/
│       └── placeholder.svg        # Default image placeholder
└── README.md
```

## License

GPL-2.0-or-later

## Author

novakodes
