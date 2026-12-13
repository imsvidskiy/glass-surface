# Releasing

The core and React packages share a version through the fixed group in
[Changesets](../.changeset/config.json). A release publishes both packages
to npm, tags the merge commit on GitHub and deploys the playground.

## Versioning

Use the highest applicable bump when writing a changeset.

| Bump  | Change                                                                                   |
| ----- | ---------------------------------------------------------------------------------------- |
| Major | Breaks existing code or changes the default appearance                                   |
| Minor | Adds an option, prop, renderer or other public API                                       |
| Patch | Fixes a bug or improves internals while preserving the public API and default appearance |

## Prepare the release

1. Update `main` and run `bun run changeset status`. Review the pending changesets.
2. Create `release/X.Y.Z` and run `bun run version-packages`. Check both
   package versions and `bun.lock`.
3. Run the [repository checks](../CONTRIBUTING.md#checks). Commit the generated
   changes as `chore(release): bump version to X.Y.Z`.
4. Open `chore(release): prepare X.Y.Z`, merge after CI passes and record
   the merge commit SHA.
5. Write the [release notes](#release-notes) in `../notes.md`.

## Publish

Use an up-to-date `main` at the release merge commit. Sign in with
`bunx npm login` using an account that can publish to `@imsvidskiy`, and
authenticate the GitHub CLI with `gh auth login`.

1. Run `bun run release`. Bun builds the packages and publishes the core before
   its React dependent. Complete the npm prompts for both packages.
2. Check the version, commit SHA and notes. GitHub releases are immutable in
   this repository. Substitute the version and merge commit in the command.

   ```sh
   gh release create vX.Y.Z --target MERGE_COMMIT_SHA --title vX.Y.Z --notes-file ../notes.md
   ```

3. Run `bun run deploy` and check the [playground](https://glass-surface.svidware.workers.dev).

## Release notes

Review the merged pull requests since the previous tag. Open with one sentence
summarizing Glass Surface X.Y.Z. Include only sections with entries, in order.

- **Added** covers new capabilities.
- **Changed** opens with breaking changes and migration steps. Summarize
  refactors and dependency updates at the end.
- **Fixed** covers bugs that shipped in an earlier release.

Describe what developers will observe. Format option and prop names as code.
Close with the contributors' GitHub usernames, excluding bots, and a
[full changelog](https://github.com/imsvidskiy/glass-surface/compare) linking
`vPREVIOUS...vX.Y.Z`.
