# Rust MIR Explorer

Rust MIR Explorer is an open-source hobby project for exploring how Rust source code compiles to MIR (Mid-level Intermediate Representation). Phase 1 will display the compiler's MIR as text. A future phase will use MIR basic blocks to build an interactive control flow graph (CFG).

## Project status

Phase 1 is planned. The local development server, application, and browser validation are pending.

## Phase 1: Local MVP

Run Rust MIR Explorer on a local Vite development server and use it in a browser to turn Rust source into MIR text. Vite serves the frontend on localhost. The browser sends compile requests directly to the public Rust Playground API.

- Set up React, TypeScript, and Vite with ESLint and scripts for development, linting, type checking, and production builds.
- Build a dark, responsive split-panel interface with a Monaco Editor for Rust source, a **Compile to MIR** button, and a read-only MIR output panel.
- Show compilation progress and clear error messages for Rust compiler diagnostics, HTTP failures, and network timeouts.
- Keep the Rust Playground client independent of the UI so a future compiler backend can replace it without changing the editor or output panel.

The editor will open with this example:

```rust
pub fn absolute_value(x: i32) -> i32 {
    if x >= 0 {
        x
    } else {
        -x
    }
}
```

## Local development

Once the Vite project is scaffolded, use Node.js and npm to install dependencies and start the development server:

```sh
npm install
npm run dev
```

Open the localhost URL printed by Vite.

Run the planned checks and production build with:

```sh
npm run lint
npm run typecheck
npm run build
```

## Rust Playground integration

The browser will send the editor's source to the public Rust Playground API using `POST https://play.rust-lang.org/compile`. The MVP will request MIR for a library crate on stable Rust, in debug mode, with the 2024 edition and tests disabled:

```json
{
  "channel": "stable",
  "mode": "debug",
  "edition": "2024",
  "crateType": "lib",
  "tests": false,
  "target": "mir",
  "code": "pub fn square(x: i32) -> i32 { x * x }"
}
```

Compilation requires network access and depends on the public service's availability and browser CORS policy. Any CORS blocker should be recorded and discussed before adding a proxy or backend.

## Phase 1 completion criteria

- `npm run dev` serves the app locally with the default Rust example loaded in Monaco.
- **Compile to MIR** sends a direct request from the localhost browser origin, shows progress, and displays the generated MIR in the read-only output panel.
- Invalid Rust shows compiler diagnostics. HTTP failures and network timeouts show clear errors.
- The editor and output panel remain usable at narrow and wide viewport sizes.
- Lint, type checking, and the production build pass. Record any browser checks that could not be run.

## Hosting

Static deployment on Cloudflare Pages is a later milestone with a $0 hosting budget. The local MVP will use the public Playground API without embedded credentials. The project scope excludes paid APIs, databases, authentication, and custom server infrastructure. Keep `node_modules` and generated build output out of version control.

## Future work

- Parse MIR text into structured basic blocks and derive CFG nodes and edges.
- Visualize the graph interactively with React Flow (`@xyflow/react`).
- Select a function when the source contains multiple functions.
- Support additional Rust compiler channels.
