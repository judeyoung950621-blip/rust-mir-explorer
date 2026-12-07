# Rust MIR Explorer

Rust MIR Explorer is an open-source hobby project for exploring how Rust source code compiles to MIR (Mid-level Intermediate Representation). View the compiler's MIR as text or explore its basic blocks in an interactive control flow graph (CFG).

## Local development

Use Node.js 24 or newer and npm to install dependencies and start the development server:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Compilation runs on the Playground, so local development only needs the frontend toolchain.

Choose **Compile to MIR**, then switch between **Text** and **Graph** in the **MIR output** panel. The graph groups blocks by MIR body and supports panning, zooming, and fitting the view.

Run lint, type checking, and the production build:

```sh
npm run lint
npm run typecheck
npm run build
```

Vite writes static files to `dist/`. Run `npm run preview` to check that build locally.

## Rust Playground integration

The browser sends the editor's source to the public Rust Playground API using `POST https://play.rust-lang.org/compile`. The MVP requests MIR for a library crate on stable Rust, in debug mode, with the 2024 edition and tests disabled:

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

Compilation requires network access and depends on the public service's availability and CORS policy. Direct requests from the default Vite development and preview origins were verified in Chrome. Requests time out after 30 seconds. Source code leaves your browser when you compile. The graph parses rustc's human-readable MIR, whose format can change with compiler releases. The raw response stays available in **Text**.

## Hosting

Static deployment on Cloudflare Pages is a later milestone with a $0 hosting budget. The local MVP uses the public Playground API without embedded credentials. Keep `node_modules` and generated build output out of version control.

## Implementation plan

### Phase 1 — Local MVP (complete)

- Serve the React and TypeScript app on localhost with Vite. Use a responsive split layout with a Monaco Rust editor and a read-only MIR output panel.
- Send **Compile to MIR** requests directly to Rust Playground through a client module independent of the UI. Show compilation status, compiler diagnostics, HTTP and network errors, and timeouts.
- Verify lint, type checking, and the production build. Test successful compilation, compiler errors, and CORS from localhost in Chrome.

The editor opens with this example:

```rust
pub fn absolute_value(x: i32) -> i32 {
    if x >= 0 {
        x
    } else {
        -x
    }
}
```

### Phase 2 — MIR parsing and CFG visualization (complete)

- Parse MIR text into structured basic blocks and derive CFG nodes and edges.
- Visualize the graph interactively with React Flow (`@xyflow/react`).
- Add a switch in the **MIR output** panel between the raw MIR text and the interactive CFG for the same compilation result.

### Later work

- Select a function when the source contains multiple functions.
- Support additional Rust compiler channels.
- Deploy the app as a public static site on Cloudflare Pages within the $0 hosting budget.
