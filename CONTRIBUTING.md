# Contributing

Report bugs and propose features through the issue forms. For anything larger
than a fix, agree on the approach in an issue first. Report vulnerabilities
through the [security policy](SECURITY.md).

## Development

Install the Bun version from `packageManager` and Node.js `^22.22.2`, `^24.15.0`,
or `>=26`.

```sh
git clone https://github.com/imsvidskiy/glass-surface.git
cd glass-surface
bun install
bun run dev
```

`bun install` also sets up the Git hooks. The [local playground](http://localhost:5173)
loads both packages from source.

The root stays on TypeScript 6 because ESLint needs its API. The workspaces use
TypeScript 7 from the Bun catalog. `noUncheckedIndexedAccess` is off for the
pixel loops.

## Project layout

| Path                             | Responsibility                                      |
| -------------------------------- | --------------------------------------------------- |
| `packages/core/src/options.ts`   | Option types, defaults, and resolution              |
| `packages/core/src/surface`      | Lifecycle, renderer selection, SVG filter, and DOM  |
| `packages/core/src/displacement` | Lens optics and the displacement map                |
| `packages/core/src/shape`        | Image loading, depth fields, and masks              |
| `packages/core/src/webgl`        | Scheduling, backdrop sampling, and drawing          |
| `packages/core/src/lib`          | Geometry, canvas, image processing, and memoization |
| `packages/core/src/style.css`    | Stylesheet of both packages                         |
| `packages/react/src`             | React adapter over the core controller              |
| `playground/src`                 | Vite application on Cloudflare Workers              |

- Export the public API only from `src/index.ts` of each package.
- Keep rendering logic in core and framework code in the
  [adapter](packages/core#building-an-adapter).
- The playground follows [Feature-Sliced Design](https://fsd.how). Import with
  `@/` across layers and relatively inside a slice.

## Checks

Run the checks in this order. The type check reads the declarations from the build.

| Command             | Coverage                                               |
| ------------------- | ------------------------------------------------------ |
| `bun run check`     | Prettier, ESLint, Stylelint, and the playground layers |
| `bun run build`     | Both packages, their exports, and their types          |
| `bun run typecheck` | Packages, core tests, and the playground               |
| `bun run test`      | Core tests                                             |

`bun run fix` applies the formatting and lint fixes. The pre-commit hook does
the same for staged files, the pre-push hook runs the other three checks, and CI
runs all four.

If you change the playground, also run `bun run --filter playground build`.
If you change rendering, try SVG in Chromium with GPU acceleration and
WebGL in Safari or Firefox. Include a resize, a renderer switch, and teardown.

## Code style

The linters enforce formatting, spacing, and most of the syntax. These rules
need your attention.

- **Names.** Use English names and kebab-case files. Start predicates with
  `is`, `has`, `can`, or `should`.
- **Conditions.** Replace `&&`, `||`, and `??` with guards, named predicates,
  and parameter defaults. Put a guard right after the value it checks.
- **Functions.** Use named functions for helpers and arrows for callbacks.
- **Spacing.** Group related one-line statements and separate independent steps
  with a blank line.
- **Types.** Define a type beside the code that owns it.
- **Comments.** Explain decisions in the guides. Leave only tool directives in
  the code.
- **Components.** Order the body as context, feature hooks, derived values,
  effects, event handlers, and JSX.
- **Styles.** Use BEM classes and put media queries inside the rules they change.
  Surround multiline declarations with blank lines.
- **Configuration.** Follow the field order of the schema or the config type,
  unless the order affects execution.
- **Tests.** Mirror the source paths under `packages/core/tests`. Separate the
  setup, the operation, and the assertions with blank lines. Restore browser
  globals after each test.

## Commits and pull requests

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) with
an imperative lowercase subject under 72 characters. Omit the final period and
trailers. Every commit must build on its own.

| Field          | Values                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| Type           | `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` |
| Optional scope | `core`, `react`, `playground`, `release`, `deps`, `deps-dev`              |
| Example        | `fix(core): keep the shape outline after a resize`                        |

1. Keep the pull request to one change.
2. If it affects a published package, run `bun run changeset` and describe the
   effect for users. Choose the bump by the [versioning table](docs/releasing.md#versioning).
3. Title the pull request like a commit. In the body, explain the change and its
   risks, and end with `Verified:` and the checks you ran. Both become the merge
   commit.
4. Put screenshots of visible changes in a comment.
5. Merge after CI passes.

Contributions are licensed under the [MIT license](LICENSE).
