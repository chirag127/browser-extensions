---
type: Reference
description: Commands that apply to the repository in its current empty state.
tags: [browser-extensions, commands]
generated: { by: claude-code, at: 2026-12-07 }
verified: 2026-12-07
---

# Commands

There are no build, run or test commands. Only Git applies.

## List tracked files

```sh
git ls-files
```

Healthy output (verified 2026-12-07):

```text
README.md
okf/architecture.md
okf/commands.md
okf/index.md
```

## Show history

```sh
git log --oneline
```

Healthy output lists the commits newest first. On 2026-12-07 it was `7d428de docs: README and OKF bundle` followed by `42eed0b Initial commit`.
