# Releasing

Both packages share one version. A release publishes them to npm, tags the merge
commit on GitHub, and deploys the playground.

## Versioning

Choose the highest bump that applies.

| Bump  | Change                                                                               |
| ----- | ------------------------------------------------------------------------------------ |
| Major | Breaks existing code or changes the default appearance                               |
| Minor | Adds an option, prop, renderer, or other public API                                  |
| Patch | Fixes a bug or improves internals without changing the API or the default appearance |

## Prepare the release

1. Update `main` and review the pending changesets with `bun run changeset status`.
2. Create `release/X.Y.Z` and run `bun run version-packages`. Check both package
   versions and `bun.lock`.
3. Run the [checks](../CONTRIBUTING.md#checks) and commit as
   `chore(release): bump version to X.Y.Z`.
4. Open `chore(release): prepare X.Y.Z` and merge it after CI passes.
5. Write the [release notes](#release-notes) in `../notes.md`, outside the repository.

## Publish

Sign in with `bunx npm login` and `gh auth login`. The npm account needs publish
access to `@imsvidskiy`.

1. Update `main` to the release merge commit.
2. Run `bun run release` and complete the npm prompts for both packages.
3. Check the version, the commit SHA, and the notes, then create the GitHub
   release. Releases are immutable, so a wrong tag can't be moved.

   ```sh
   gh release create vX.Y.Z --target MERGE_COMMIT_SHA --title vX.Y.Z --notes-file ../notes.md
   ```

4. Run `bun run deploy` and check the [playground](https://glass-surface.svidware.workers.dev).

## Release notes

Review the pull requests merged since the previous tag. Open with one sentence
about Glass Surface X.Y.Z, then add the sections that have entries, in this order.

- **Added** lists new capabilities.
- **Changed** starts with breaking changes and their migration, and ends with
  refactors and dependencies.
- **Fixed** lists bugs from earlier releases.

Describe what developers will notice, and format option and prop names as code.
Close with the GitHub usernames of the contributors, without bots, and a
[full changelog](https://github.com/imsvidskiy/glass-surface/compare) link to
`vPREVIOUS...vX.Y.Z`.
