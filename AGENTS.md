# Development

- Make the smallest change that fully satisfies the request. Preserve existing behavior outside the requested scope and avoid unrelated refactors or formatting changes.
- Add functionality only when the request requires it. Keep future-phase features out of the current change.
- Keep code modular and readable. Reuse existing modules where they fit, use descriptive names, and give each module a clear responsibility.
- Add a dependency only when it is needed. For every new dependency, verify the available releases and use the latest version compatible with the project's runtime, toolchain, and existing dependencies.
