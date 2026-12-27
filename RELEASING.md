# Releasing

Push a version tag and the `release` workflow does the rest:

1. checks that the tag, `web/react/package.json` and `CHANGELOG.md` agree
2. runs every check that runs on Linux, where the package is built (look at the Mac one on `main` before you tag)
3. publishes that exact build to npm (`latest`, or `next` for a version like `0.2.0-beta.1`)
4. creates the GitHub release, with that part of the changelog as its notes

Running a failed release again is safe. A version already on npm is skipped.

## Once: the npm token

1. On npm: **Access Tokens → Generate New Token → Granular**, with read and write access. For the very first publish choose **All packages**, because `pulse-blood-ui` doesn't exist yet. If npm offers to bypass two-factor authentication for the token, turn that on, or the workflow can't publish.
2. On GitHub: **Settings → Environments → npm → Add environment secret**, named `NPM_TOKEN`.
3. After the first release, replace it with a token that can only write to `pulse-blood-ui`.

Only tags starting with `v` can use that environment, so pull requests never see the token.

## Each release

```sh
# 1. in CHANGELOG.md, move "Unreleased" under a new "## 0.2.0"
# 2. set the same version
npm version 0.2.0 --no-git-tag-version -w react --prefix web
git commit -am "Release 0.2.0"
git tag v0.2.0
git push origin main v0.2.0
```

The film is attached to a release of its own, `film-1`, because the website's build downloads it from there. Leave that one in place.
