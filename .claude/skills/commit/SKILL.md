---
name: commit
description: Commit the currently staged changes with a short, accurate message. Reads the staged diff, writes a 5 to 8 word subject and a description of at most 20 words, then runs git commit. Only runs when the user types /commit. Never stages files, pushes, or amends.
disable-model-invocation: true
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*), Bash(git rev-parse:*), Bash(git switch:*), Bash(git commit:*)
argument-hint: "[optional hint about what to emphasise, or 'here' to commit on the current branch]"
---

# /commit

Commit what is **already staged**, with a message that is short and true to the diff.

## Message rules (hard limits)
- **Subject: 5 to 8 words.** Imperative mood ("Add", "Fix", "Remove"), sentence case, no trailing period, no prefix like `feat:`.
- **Description: at most 20 words.** One sentence saying what changed and why. No bullets, no filler.
- Both must describe the **staged diff only**. Do not mention unstaged work or things you did not see.
- Be specific: name the area or file purpose ("requirements", "skills", "login validation"), not "update files" or "misc changes".
- Count the words before committing: list them numbered, and rewrite if the subject is outside 5 to 8 or the description is over 20. A hyphenated word counts as one word.
- If the session context tells you to add a `Co-Authored-By` trailer for commits, add it as a separate final line after a blank line. The trailer does not count towards the word limits.

## Steps
1. **Check state.** Run `git status --short` and `git diff --staged --stat`.
   - **Nothing staged:** stop. Say there is nothing staged, list any unstaged or untracked files, and tell the user to stage what they want (do **not** run `git add`).
   - **Merge, rebase or cherry-pick in progress:** stop and tell the user.
2. **Read the staged diff.** Run `git diff --staged`. If it is very large, read it file by file with `git diff --staged -- <path>` and rely on `--stat` for the overview. Summarise the **intent** (one logical change) rather than listing files.
3. **Safety check.** If the staged diff adds likely secrets or credentials (`.env`, private keys, tokens, passwords, `credentials.json`, `.claude/settings.local.json`), **stop and warn**. Do not commit. Name the file and line.
4. **One logical change?** If the staged set clearly mixes unrelated changes, still commit (the user chose what to stage) but make the subject reflect the dominant change, and add a one-line note afterwards suggesting a split next time.
5. **Branch check.** Run `git branch --show-current` and `git rev-parse --verify HEAD`.
   - If the current branch is `main` or `master` **and it already has commits**, create and switch to a branch first, unless the user passed `here`: `git switch -c <kebab-case-slug-from-subject>` (max 5 words). Tell the user which branch you created.
   - If the branch has no commits yet (first commit) or the user passed `here`, commit on the current branch.
6. **Write the message** using the rules above. If the user passed a hint in the arguments, let it steer emphasis, but keep to the limits.
7. **Commit** using a heredoc so quoting is safe:
   ```bash
   git commit -F - <<'EOF'
   <subject>

   <description>

   <Co-Authored-By trailer, only if the session context specifies one>
   EOF
   ```
   - Never use `git add`, `git commit -a`, `--amend`, `--no-verify`, or `git push`.
   - If a pre-commit hook fails, report the failure, fix the cause if it is obviously within the staged change, re-stage nothing yourself, and ask the user before retrying. Do not bypass hooks.
8. **Report.** Show `git log -1 --stat` (short), then say in one or two lines: the subject, the description, the branch, and whether anything is left unstaged.

## Good and bad examples
| Verdict | Subject | Description |
|---|---|---|
| Good | `Add MSI requirements summary document` (5 words) | `Captures MSI scope, modules, integrations, sizing and open questions from the RFQ for architecture work.` (15 words) |
| Good | `Fix duplicate item numbering in requirements` (6 words) | `Table 3 had two item 28 entries; renumbered references to match the RFQ text.` (14 words) |
| Bad (too short) | `Update docs` | `Changes.` |
| Bad (too long) | `Add comprehensive new documentation covering every requirement area in detail now` | `...` |
| Bad (vague) | `Misc fixes and updates here` | `Various changes to several files.` |

## Notes
- This skill commits only what is staged. If the user wants everything committed, they stage it first.
- It never pushes. Pushing and opening a pull request are separate, explicit requests.
- It is invoked only by the user typing `/commit` (automatic model invocation is disabled on purpose, because committing is an action with lasting effect).
