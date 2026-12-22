# Contributing

Use the issue forms for bugs and feature requests. Include a reproducible
example for a bug. For work larger than a fix, agree on the approach in the
issue first. Report vulnerabilities through the [security policy](SECURITY.md).

## Development

Use the Bun version in `packageManager` and a Node.js version supported by
Stylelint (`^22.22.2 || ^24.15.0 || >=26`). The project uses Bun workspaces.

```sh
git clone https://github.com/imsvidskiy/glass-surface.git
cd glass-surface
bun install
bun run dev
```

Lefthook installs the Git hooks during setup. The [local playground](http://localhost:5173)
loads both packages from source. For a production build of the playground,
run `bun run --filter playground build`.

## Project layout

| Path                             | Responsibility                                              |
| -------------------------------- | ----------------------------------------------------------- |
| `packages/core/src/lib`          | Geometry, canvas, image processing and memoization          |
| `packages/core/src/options.ts`   | Option types, defaults and resolution                       |
| `packages/core/src/shape`        | Image loading, depth fields and masks                       |
| `packages/core/src/displacement` | Lens optics and the displacement map                        |
| `packages/core/src/webgl`        | Scheduling, backdrop sampling and drawing                   |
| `packages/core/src/surface`      | Lifecycle, renderer selection, SVG, styles and DOM mounting |
| `packages/core/src/style.css`    | Stylesheet shipped by both packages                         |
| `packages/react/src`             | React adapter over the core controller                      |
| `playground/src`                 | Vite application deployed to Cloudflare Workers             |

Keep public exports in each package's `src/index.ts`. Both adapters consume the
same [controller and rendering helpers](packages/core#building-an-adapter).
Keep browser integration in the adapters and share rendering logic in core.

The playground follows [Feature-Sliced Design](https://fsd.how). The `app` layer
loads `pages/playground`, which uses `shared` controls and utilities. Use `@/`
across layers and relative imports inside a slice.

## Checks

Run the following commands in order. The build generates the declarations
used by the React package during type checking.

| Command             | Coverage                                                             |
| ------------------- | -------------------------------------------------------------------- |
| `bun run check`     | Prettier, ESLint, Stylelint and Steiger's playground import checks   |
| `bun run build`     | Both packages, their stylesheets, publint and Are the Types Wrong    |
| `bun run typecheck` | Core, its tests, the React adapter and the playground                |
| `bun run test`      | Bun tests for options, geometry, shapes, the DOM lifecycle and WebGL |

`bun run fix` formats files, applies ESLint and Stylelint fixes, then formats
again. The pre-commit hook does this for staged files. The pre-push hook runs
the build, type check and tests. CI runs all four checks.

The workspaces use TypeScript 7 from the Bun catalog. ESLint uses the
TypeScript 6 API at the root. The shared strict configuration allows unchecked
array indexing for the pixel loops.

Mirror source paths under `packages/core/tests`. Arrange the scenario, perform
the operation and assert the result in separate groups. Restore browser globals
after each test. For rendering changes, also exercise SVG in GPU-accelerated
Chromium and WebGL in Safari, WebKit or Firefox. Include a resize, a renderer
switch and teardown.

## Code style

- Use English names and kebab-case filenames. Name predicates with `is`,
  `has`, `can` or `should`. Define types beside their owners with `type`.
- Keep imports together. Put guards immediately after their inputs and use
  braces for control flow. Prefer early returns, named predicates and
  parameter defaults. Avoid `&&`, `||`, `??`, their assignment forms and
  nested ternaries.
- Group related single-line statements with the same source or target.
  Separate independent steps, multiline statements and exits with a blank
  line. Expand records one field per line. Let Prettier wrap sequences.
- Use named functions for helpers, block bodies for stored arrows and concise
  expressions for inline callbacks. Use template strings for interpolation.
  Keep explanations in the guides and source comments limited to tool directives.
- In new components, group context, feature hooks, derived values, effects,
  event handlers and JSX in that order. Keep existing hook order stable.
- Use BEM classes, custom properties first and Recess declaration order.
  Keep media queries inside the rules they modify. Separate multiline
  declarations and blocks with a blank line.
- Follow the linked schema's field order in configuration files. For typed
  configs, use the order in the tool's config type. Preserve order where it
  affects execution, such as Vite plugins and package export conditions.

## Commits and pull requests

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
Write an imperative lowercase subject under 72 characters without a trailing
period. Keep each commit independently buildable and omit trailers.

| Field          | Values                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Type           | `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` |
| Optional scope | `core`, `react`, `playground`, `release`, `deps`, `deps-dev`              |
| Example        | `fix(core): keep the shape outline after a resize`                        |

Keep a pull request focused on one change. For published package changes,
run `bun run changeset` and describe the effect for users. Follow the
[release guide](docs/releasing.md#versioning) to choose the version bump.

GitHub uses the pull request title and body for the merge commit. Use a commit
subject for the title, explain the change and its risks, and end with
`Verified:` followed by the checks you ran. Put screenshots of visible changes
in a comment. Wait for CI to pass before merging.

Contributions are licensed under the [MIT license](LICENSE).
