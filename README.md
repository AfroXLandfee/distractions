# Distracted.
*Track where your time goes.*

Distracted is a fast, local-first time tracking and distraction logging application for macOS. It features a bold, high-contrast aesthetic and runs as a lightweight native desktop application powered by React, Vite, and Tauri.

## Prerequisites

Before compiling the application, ensure your macOS environment is set up with the required dependencies:

1. **Xcode Command Line Tools**: Required for compiling native macOS binaries.
   ```bash
   xcode-select --install
   ```
2. **Node.js**: Required for the React frontend (we recommend using the latest LTS version).
3. **Rust**: Required for the Tauri backend. Install it via `rustup`:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   ```

## Compilation

Follow these steps to compile the application from source:

1. **Clone the repository** (if you haven't already):
   ```bash
   # navigate to your project directory
   ```

2. **Install Node dependencies**:
   ```bash
   npm install
   ```

3. **Run in Development Mode** (optional):
   To test the app locally with hot-module replacement (HMR), run:
   ```bash
   npm run tauri dev
   ```

4. **Build the Production Application**:
   To compile the final `.app` bundle and installer `.dmg`, run:
   ```bash
   npm run tauri build
   ```
   *Note: The first build will take some time as it compiles all Rust dependencies from scratch.*

## Installation

Once the compilation (`npm run tauri build`) is complete, you can install the application:

1. Open Finder and navigate to the generated bundles directory:
   ```text
   src-tauri/target/release/bundle/dmg/
   ```
2. You will find a `.dmg` file inside this folder (e.g., `distracted_0.0.0_aarch64.dmg`).
3. **Double-click** the `.dmg` file to open it.
4. **Drag and drop** the `Distracted.app` icon into the `Applications` folder shortcut.
5. Open your Applications folder and launch **Distracted**.

*(Alternatively, you can find the raw `.app` file inside `src-tauri/target/release/bundle/macos/` and drag it manually to `/Applications`.)*
