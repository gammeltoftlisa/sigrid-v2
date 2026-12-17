@AGENTS.md
@DESIGN.md

# Design skills: always, for every piece of UI

Whatever you design or change (a screen, a component, a flow, an animation, copy on screen), load these three skills
first with the Skill tool and design with them, every time:

- **UI:** `frontend-design:frontend-design`, Anthropic's own skill for distinctive, intentional visual design.
- **UX:** `ui-ux-pro-max`, the widely used UI/UX skill with its UX guidelines (flows, states, accessibility, interaction).
- **Animation:** `motion-framer`, for Motion (`motion/react`), the animation library this app uses: springs, layout and
  shared-layout animation, gestures, keyframes.

They work inside the rules of `DESIGN.md`, never against them: where a skill and `DESIGN.md` disagree, `DESIGN.md` wins.

# Working: check it yourself, spend few tokens, commit as you go

**Check your own design work, then keep going until it's right.** Never hand UI or motion back for the person to
judge. Look at it yourself, find what's off, fix it, look again, and stop only when you'd ship it. Then say in one or
two lines what you checked and what you changed.
- Static UI: a story in the Storybook (`sewing-app`), one screenshot per change at the size that matters.
- Motion: `scripts/film/film.mjs` records the interaction in headless Chrome, `scripts/film/sheet.sh` turns the frames
  into one cropped contact sheet. Read that one image, never frame by frame.
- The real app needs a login: use the person's own Chrome (Claude in Chrome) when it's connected; never get round
  the login.
- Start Storybook only to check, and stop it afterwards.

**Spend few tokens.**
- Search before reading: `grep -n`, then `sed -n` for the lines needed. Never read a whole large file, and never
  read a file again after editing it.
- Make many edits in one script, and check once at the end (`tsc` plus `eslint` on the changed files).
- Images: one contact sheet instead of several screenshots, cropped to what matters, scaled down where detail
  doesn't matter.
- Replies: short, no recap of what the person already knows. Plans in a few lines, then build.
- Sketch an unsettled design in text first, and build after a yes. Don't ask multiple-choice questions about flows;
  give a recommendation.

**After each finished piece of work, without being asked:** update `DESIGN.md` and the Storybook if the design
changed, sync the Storybook (`node scripts/sync-from-app.mjs <this repo>` in `sewing-app`), save to memory what's
worth keeping, and commit both repos with a message that says what changed. Never push without being asked.

**Long sessions:** Claude Code compacts the conversation by itself at about 300k tokens (`autoCompactWindow: 300000`
in `~/.claude/settings.json`). Never ask the user to type `/compact`. Before a big new piece of work in a long session,
commit and save memory first, so nothing is lost when it compacts.
