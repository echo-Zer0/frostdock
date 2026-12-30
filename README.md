# iHomepage - Cyberpunk Glass Edition

> **A Next-Generation Brave Browser New Tab & Homepage Extension**  
> Blending high-performance iOS glassmorphic aesthetics with a dark cyberpunk atmosphere, responsive multi-page screen snapping, local-first storage, editable categories, automatic favicon resolution, and interactive apps.

---

## ⚡ Overview

**iHomepage Cyberpunk Glass** is a production-grade Chromium / Brave extension (Manifest V3) designed to transform your default new tab page into a sleek, futuristic workspace. Built with native ES modules and hardware-accelerated CSS3 backdrop filters, it delivers fluid 60fps animations with zero bloat and zero external tracking.

---

## 🚀 Key Features

### 1. Horizontal Sliding Screen Transition (Zero Vertical Scroll)
- **Zero Page Scroll**: The page is locked to `100vh` with `overflow: hidden`—there is zero vertical document scrolling.
- **Smooth Sliding Transition**: Changing screens triggers a horizontal slide powered by `transition: transform 0.52s cubic-bezier(0.16, 1, 0.3, 1)`:
  - **Scroll Down / Swipe Right**: Glides horizontally to the next screen.
  - **Scroll Up / Swipe Left**: Glides horizontally back to the previous screen.
- **Smart Debounce & Momentum Lock**: Uses an accumulated threshold and a 550ms cooldown lock to prevent trackpad inertial momentum from accidentally skipping multiple screens.
- **Component Scroll Isolation**: Does not interfere with scrolling inside open modals, folders, drawers, or scrollable sub-elements.
- **Visual Page Indicators**: Glowing neon pagination dots indicate the active screen and remain clickable.

### 2. Stable, Refined Hover & Focus (Zero Movement)
- **Stable Positioning**: All buttons, widgets, app cards, website cards, squircles, and navigation items remain firmly in place when hovered or focused.
- **No Jumping / Upward Shift**: Completely eliminated `transform: translateY(...)` and scaling jumps.
- **Subtle Specular Highlights**: Interactive elements transition smooth border highlights (`border-color 150ms ease`), subtle ambient glows (`box-shadow 150ms ease`), and surface lighting.

### 3. Fully User-Editable Categories (AI / Work / Entertainment / Website)
The central website navigator contains standard categories (`Website`, `Work`, `Entertainment`, `AI`) and is completely customizable:
- **Rename Categories**: Click the **Rename** button to rename any category (e.g. `Work` → `Productivity`). Changes persist across browser sessions.
- **Add Websites**: Each category has a dedicated `+ Add Website` action allowing you to add custom sites with just a name and URL.
- **Edit Websites**: Edit any website's title or URL with one click.
- **Remove Websites**: Remove individual websites with immediate UI update and local persistence.
- **Delete Categories**: Delete unwanted categories with automatic fallback to the next category.

### 4. Create Custom Categories
- **`+ Create Custom` Button**: Prominently placed in the category bar to create new groups (e.g., `Development`, `Research`, `Trading`).
- **Modal Creation Flow**: Clean, minimal glassmorphic modal with category name input.
- **Equal Functionality**: Custom categories possess the exact same capabilities as built-in categories (rename, add/edit/remove websites, delete).

### 5. Automatic Website Favicon Resolution
- **Zero Manual Uploading**: Enter any URL (e.g. `https://github.com`), and the extension automatically resolves and displays its favicon.
- **Multi-Tier Resolution Engine**: Probes direct origin `/favicon.ico`, high-res 64px Google S2 favicon service, and DuckDuckGo favicon API.
- **Fail-Safe Fallback**: If a website blocks or lacks a favicon, a clean SVG icon is automatically shown. Broken-image placeholders are strictly prevented via `onerror` handlers.
- **Local Caching**: Resolved favicons are stored directly on the website record to prevent redundant network requests on every new tab open.
- **URL Change Re-Resolution**: Editing a website's URL automatically re-fetches and updates the favicon.

### 6. iOS Glassmorphism Meets Cyberpunk Aesthetic
- **Translucent Frosted Glass**: High-depth backdrop blur panels (`backdrop-filter: blur(28px)`) with subtle specular lighting, refined 1px borders, and iOS squircle radii.
- **5 Dynamic Themes**:
  - `cyber-neon`: High-contrast electric cyan and deep obsidian glass (Default).
  - `tokyo-midnight`: Cyberpunk hot magenta, purple haze, and neon reflections.
  - `matrix-grid`: Digital phosphor green matrix rain and dark hues.
  - `synthwave-sunset`: Warm twilight orange, vaporwave violet, and sunset gradients.
  - `obsidian-glass`: Ultra-minimalist dark monochrome glass with diamond accents.
- **Dynamic Wallpapers & Adjustments**: Live preset gradients (Aurora, Tokyo Neon, Matrix Grid, Cyber Sunset, Deep Void) with real-time blur and brightness sliders, plus custom image URL support.

### 7. Interactive Folders & Drag-and-Drop
- **2×2 Mini-Icon Preview**: Folders render a compact 2×2 live icon cluster inside the squircle with automatic favicons.
- **Website onto Website Folder Creation**: Drag any website shortcut directly onto another to automatically create a grouped folder.
- **Drag into Existing Folder**: Drop any website onto an existing folder to add it.
- **Folder Modal Popover**:
  - Clicking any folder smoothly expands a centered glassmorphic popover.
  - **Inline Renaming**: Click the folder title to edit it in place with immediate persistence.
  - **"Open All Websites" Action**: One-click button to launch every website in the folder into separate tabs.

### 8. Dedicated Apps & In-Page Modals
- **Calculator**: Glassmorphic standard calculator with basic arithmetic and memory operations.
- **Scientific Calculator**: Advanced trigonometry, powers, square roots, and factorials.
- **Minimalist Ambient Clock**: Fullscreen aesthetic digital timepiece with seconds readout and live date.
- **World Clock**: Instant multi-timezone monitoring across London, New York, Tokyo, and Sydney.
- **Reading List & Bookmarks**: Fast in-memory bookmarking and reading-list scratchpad.

### 9. Right-Click Context Menu
Right-click anywhere on the new tab canvas or directly on any shortcut:
- **Canvas Context Menu**: `+ Create Website`, `📁 Create Folder`, `🖼 Wallpapers`, `🎛 Widgets`, `⚙ Settings`.
- **Item Context Menu**: `Open in New Tab`, `Edit Website`, `Remove`.

### 10. Backup Export & Import (100% Local First)
- **Local Storage Engine**: Uses `chrome.storage.local` with automatic fallback to browser `localStorage`.
- **JSON Configuration Backup**: Export your entire custom layout, websites, folders, apps, and themes into a single `.json` file.
- **One-Click Restore**: Import any previously exported JSON file to restore your configuration instantaneously.
- **Zero Cloud Tracking**: No sign-in or accounts required; everything is stored locally on your machine.

---

## 📂 Project Architecture

```
my-brave-extension/
├── manifest.json              # Chrome/Brave Manifest V3 configuration
├── index.html                 # Main New Tab document
├── README.md                  # Documentation and manual
├── assets/
│   └── icons/                 # Extension toolbar icons (16, 48, 128)
├── css/
│   ├── main.css               # Base layout, scroll snapping, category styles
│   ├── glassmorphism.css      # Frosted glass, stable hover/focus states, squircles
│   ├── cyberpunk-theme.css    # 5 themes, color palettes, neon glow utilities
│   └── animations.css         # Spring transitions, modals, drag states
└── js/
    ├── app.js                 # Application entry point & coordinator
    ├── storage/
    │   ├── config.js          # Default configuration schema (Website, Work, Entertainment, AI)
    │   ├── migration.js       # Migration logic (purges legacy RSS & Terminal)
    │   └── storage.js         # chrome.storage.local wrapper & JSON export/import
    ├── components/
    │   ├── header.js          # Top header bar, iHomepage button, live clock
    │   ├── search.js          # Pill search bar & multi-engine selector
    │   ├── grid.js            # Scroll-based screen navigation & widget container
    │   ├── folder.js          # Folder squircle & popover modal with favicons
    │   ├── dragdrop.js        # Drag-and-drop folder creation & reordering
    │   └── contextmenu.js     # Custom right-click context menu
    ├── widgets/
    │   ├── weather.js         # Real-time weather card
    │   ├── calendar.js        # Interactive calendar
    │   ├── websiteCenter.js   # Editable categories, custom tabs, website management
    │   └── clock.js           # Digital neon clock widget
    ├── modals/
    │   ├── menuDrawer.js      # Main iHomepage options drawer (5 categories)
    │   └── websiteModal.js    # Add/Edit Website modal with automatic favicon
    ├── apps/
    │   └── appModals.js       # Built-in Calculator, Clock, Bookmarks modals
    └── utils/
        ├── favicon.js         # FaviconService: resolution, fallback & caching
        └── icons.js           # SVG icon library & brand color mappings
```

---

## 🛠 Installation Guide for Brave Browser

You can load this extension directly into Brave without needing any build tools or bundlers:

1. Open **Brave Browser**.
2. Navigate to `brave://extensions` in the URL bar (or open menu **Settings > Extensions**).
3. Enable **Developer mode** using the toggle switch in the top-right corner.
4. Click the **Load unpacked** button in the top-left toolbar.
5. Select the project directory:
   ```
   /home/zero/Templates/customization/my-brave-extension
   ```
6. Open a **New Tab** (`Ctrl + T` or `Cmd + T`).
7. Enjoy your Cyberpunk iOS Glassmorphic homepage!

---

## 🛡 Security & Privacy

- **Minimal Permissions**: The extension only requests `"permissions": ["storage"]` in `manifest.json`.
- **Zero Third-Party Telemetry**: No tracking scripts, analytics, or remote fonts are loaded.
- **Removed Unwanted Items**: Unnecessary promo features and tracking from legacy extensions (About, Feature Introduction, Mobile Side, My Website, RSS feeds, Sign In / Sign Up, Cyber Terminal) are completely eliminated.

---

## ⌨ Keybindings & Shortcuts

| Shortcut | Action |
|---|---|
| `Scroll Down` (`↓`) | Move to next screen / section |
| `Scroll Up` (`↑`) | Move to previous screen / section |
| `Esc` | Close any active modal, drawer, or context menu |
| `Enter` (in Search) | Execute search with selected engine or visit typed URL |
| `Right Click` (on Canvas) | Open canvas actions menu (`+ Website`, `+ Folder`, `Settings`) |
| `Right Click` (on Icon) | Open shortcut actions menu (`Edit`, `Open in New Tab`, `Delete`) |
| `Drag & Drop` | Drag website onto website to create a folder |
