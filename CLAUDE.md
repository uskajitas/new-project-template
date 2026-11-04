# Instructions for any agent working in `new-project-template`

See `../CLAUDE.md` for the machine-wide rules. The one below is not optional.

## COMMIT AND PUSH. ALWAYS. THIS IS RULE ZERO.

**Commit and push after every working change. Never work longer than
15 minutes without pushing.**

This is not tidiness. On 2026-08-21 an agent worked five hours without
committing, the auto-deploy watcher ran `git reset --hard origin/main`,
and all five hours were destroyed. It then happened a SECOND time, sixty
seconds after a commit — because the commit was never pushed.

**A commit that is not pushed does not exist.** The auto-deploy watcher
that caused this is RETIRED (2026-09-04) — it no longer resets anything,
but that doesn't make unpushed work safe. Anything only on disk, and
anything only committed locally, is not backed up anywhere else.

Every single time something works:

```bash
git add -A && git commit -m "what changed" && git push origin main
```

- After each fix that compiles and passes tests. Not at the end.
- Before answering the user. Before any pause. Before any build.
- Before running anything that pulls, resets, deploys or restarts.
- If you are about to say `Finished`, you have already pushed.

Never `git reset --hard`, `git checkout -- .` or `git clean -fd` on work
you did not personally write and push. If a sync refuses because of local
changes, `git stash` them — a stash can be recovered, a reset cannot.

The work is not saved when it runs. It is saved when it is on the remote.

## THE LOOK: GLASSOMORPHIC, THE SAME AS UWIDGET AND UPIPELINE

Every project starts on this UI and stays on it. Read docs/UI_GUIDELINES.md before UI work.

- **Client shell** (`client/src/`): `App.tsx`, `app_setup.tsx` (the menu), `auth/` (sign-in and the
  user), `ui/` (the component library and the shell), `pages/`.
- **Look panel:** account menu > Look (admins). Every visual setting, saved per app, so each app
  looks unique on the same patterns. Never remove it. Client: uwidget's `@skin/look`, server `theme.ts`, `fonts.ts`.
- **Glass UI, Look, Source code:** uwidget's skin, imported as `@skin/...`, never copied (`../uwidget/docs/SHARED_SKIN.md`). Seeded from
  `server/seed` on the first start.
- **Widget manager:** uwidget's, never a copy: `@widget_manager/...` resolves to
  `../uwidget/client/src/widget_manager` (uwidget checked out beside this repo).
- Code is Prettier-formatted (`.prettierrc.json`, width 100).

## STOP REINVENTING — Juan's rule, every repo, every agent

Every UI component is already settled. Before writing any component, control, picker, modal, tabs,
canvas or hook, search the repo (and its skin folder) for the one that exists and import it.
Never copy one into a new folder, never write "a quick one". If you think none exists, ask Juan
which to use before writing a line.

- Colour: the settled EasyColor picker of the app's skin. Never a new picker, never `<input type=color>`.
- Modals: the skin's Modal. Fixed width AND height; content scrolls inside; it never changes size.
- Pan / zoom / fit surfaces: the widget manager's InfiniteBoard. Never a hand-written canvas.
- Tabs, buttons, checks, ranges, dropdowns, popovers, confirms: the skin's components.
