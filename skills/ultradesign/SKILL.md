---
name: ultradesign
description: Designs from a one-line request - a new marketing page, a new multi-screen product or a redesign of an existing service. Each cycle makes the work, has a cold outside eye look at it, and stops to show you; reply "one more" or "continue".
---

# Ultradesign

## Goal

Work that reads as a real senior designer's. A cycle makes it, a cold eye with no context looks at it, a short memo
carries what was learned, and the next cycle starts from scratch carrying only that memo and what survived.

## Workflow

Run OMD commands with `omd` (on Pi, through `omd_cli`). They are yours to run; the human only ever types this skill's
name and their words. Only the `omd thin` commands and the tools named in this skill belong to this loop; no other
`omd` command is part of it. Start with `omd thin status`; it says where the loop is.

- **No loop yet.** Read the request and the folder. No product source: a new marketing page or a new multi-screen
  product, by what the request asks for. An existing service whose screens the request changes: a redesign. Then
  `omd thin start --kind marketing|product|redesign --request "<the request, verbatim>"`, adding `--continue` only
  when the human said to keep going without stopping (`continue without stopping: <request>`; the request is what
  follows the colon). Make cycle 1 (A cycle, below).
- **Being made.** You are resuming after a break or compaction. Read the memo and carry on with the cycle from where
  the files stand.
- **Next cycle due.** A cycle starts only in a fresh conversation. If this invocation is the first message of the
  conversation, run `omd thin begin` (it archives the last cycle's source out of the tree and restores the starting
  state), then make the cycle. Otherwise end your turn in one line: on Pi a fresh session opens by itself; on Claude
  Code or Codex the human starts a new session (`/clear` or a new chat) and runs this skill again.
- **Stopped.** The human's reply decides. "one more": `omd thin go --say "<their words>"`. "continue":
  `omd thin go --continue --say "<their words>"`. Put everything they said about the work into `--say`, verbatim.
  Then follow "Next cycle due". A question is answered and the loop stays stopped.

When `omd thin close` stops the loop, show the human, in this order: where the result is and how to open it; the cold
eye's answer, verbatim; whether this cycle was better or not better than the previous one (when not, the previous
cycle's work was restored as the result and this one archived); this cycle's memo; and what the next cycle would
throw away and rebuild (`omd thin status` lists all of it). Then name the replies, typed after this skill's name:
"one more" runs one cycle and stops again, "continue" runs on until the cold eye finds no tell, a cycle is not better
than the one before, or cycle 3 is reached. End your turn.

## A cycle

This work is yours. It ships under your name and you will maintain it. If what you made is ordinary, do not polish it:
throw it away and recompose. The target: the key screens of the request (for a redesign, every screen and flow of what
it names: lists, creation steps, details, editors, settings, empty states), built in the project's real code (React,
Vite and strict TypeScript for new work), that a senior designer would sign, at desktop and phone width. An app people
carry (iOS, Android, weather) is phone first: desktop gives the same app more room. A deck is 16:9 slides stepped
through with keys, never a scrolling page; a poster or label is one fixed print frame.

Every cycle starts again from the request and the project's real material, and solves the request anew. If
`.omd/thin/memo.md` holds earlier cycles, read it first as knowledge of how to work, what to avoid and what survives,
never as content: nothing from the memo, the cold eye or this loop's history appears on the page or in its copy unless
the request asks for it. The memo is all that survives of earlier cycles, together with the assets it names, the
chosen work in `.omd/thin/reference/` and, for a redesign, `.omd/thin/before/`. Do not try to recover anything else.

Read the project's real material: README, logo, words, data, the product itself. For a
redesign, capture the before state first (`omd thin shoot <url> --before` for every screen the work touches), then use
the product as its people do: each main task from first screen to result, desktop and phone. Write
`.omd/thin/before/contract.md`: screens, routes, data, what every control does, the product's look (type, colour,
rules, image treatment, tone), and where use is hard (what you could not find, needless steps, guesses, what the phone
hid). All of it stays except that last list, which the redesign answers by changing structure: what comes first, what
a screen is for, which steps merge or go, where the next action waits. Headings over the same structure answer
nothing; a new palette, typeface or component style is a restyle only a request allows. Someone who knew the before
should recognise the after at a glance and find it easier.

Gather references at image level, one job per image: a type pairing, a grid, an object treatment, a way of showing
data. Look through real products' own sites and galleries (`omd thin refs dribbble|cosmos|siteinspire "<one job>"` shows
the results as one image; `omd thin refs keep <image-url> --job "<the job>"` keeps one). `omd thin` refuses a site whose robots.txt
closes it to AI agents; take another. In cycle 1, choose one real finished work
and capture it (`omd thin shoot <url> --reference`): the most finely crafted of its kind a gallery holds, not the
category's biggest product. Keep it beside your own to the end; for a redesign, a
product that organises the same work well, whose look does not transfer.

Preserve redesign imagery. For new work, name the moment of use, the first answer and the next decision.
Give repeated data one home. Carry the offer into the task. Let people change one choice without re-entering others. Find a visual form specific to this subject. If swapping nouns works, recompose.
Draw instruments from real values. Use project assets or code. When authorised, use `omd imagegen --kind photo`
for scenes, `--kind asset` for objects, then `omd studio asset <candidate> --out public/assets/<name>.png`
(`--cut` for objects). Logos and controls stay code.

Before building out, explore both compositions from thin start, status or begin. Change scale, silhouette, light,
type and the path to the answer. Try one with half the elements. Draw finished first screens in code or, when
authorised, `omd imagegen --kind page` (`--viewport mobile` for phones). Never ship a screenshot.
Prototype the decisive action in both with identical real content.
Capture each pair with `omd thin try <local-page> --action <selector> --expect <result> --study <name> --viewport mobile`
(or desktop). For details add `--return-action <back> --restore <selected-text-element>`.
Compare a nondefault choice, detail and return with `omd studio sheet --name comps <images...>`.
Reject decoration that suggests false behaviour. Choose for character and clear feedback.
Keep repeated actions and undo in reach on phones. Verify the change in detail.
For requested modes, design the hardest screen first. Distinguish the subject, supporting marks and controls
at low contrast by shape, weight and space. Show the outcome and a way back. Preserve the original context
of saved values when preferences change. Carry the winning treatment through production.

Render early with `omd thin shoot <page> --out .omd/work`. Run `omd thin review <render.png>... --viewport
mobile|desktop|frame --comp <chosen.png>` with the matching screen first, same state and viewport. For local slides or posters,
use `--frame <css>` on check and shoot for each active frame. Give each shot a distinct `--name`.
Check lost (coral) and added (cyan) edges at full size before colour differences. Verify actions, artwork and
hierarchy even when colours match. Ignore harmless decoration. Fix, recapture and compare. Keep legibility and workflow gains.

Compose the key screens around the lead so it changes their structure, not their decoration. Render, and look at your
screens beside the chosen work at desktop and mobile (`omd thin shoot <page>`, `omd studio sheet --name beside
<yours.png> <theirs.png>`, `omd measure`). If shown work's first screen, seen small, leaves nothing remembered, give one
thing the screen first. Subtract. What a template would have put there goes first: English or all-caps labels over
headings, section numbers, a headline's second line in another colour, arrow glyphs on links, captions that explain or
excuse the work, props tilted for effect, a coloured bar down one side of a row or card, a count set as a headline. One
stays only when this page's content needs it. Test real Korean copy at 320px. Keep words whole and let text boxes grow. Finish it as a shipped product, at
real size and enlarged: one icon family aligned to text, one spacing scale, every control's states, real empty, loading
and error states. Then give what people use to a first-time user: spawn `oh-my-design:internal-user` with only the local address
and two or three main tasks in a person's words (on Pi, be that person in the browser), and fix by structure where they
hesitated, guessed or failed.

On disposable local previews, test `omd thin try <page> --action "<visible control>" --expect "<new result>"`.
Check tap size and reach before scrolling. For landings add --headline h1. Check clipping against photo crops.
Expect usable panel content. Move passive metrics below tasks unless decisive. For saved values, target the value itself with --expect, add --expect-text "<exact new value>" and --reload.
A selector alone checks visibility.
Retest with --viewport narrow (320px), compact, mobile, tablet or desktop.
For multi-screen tasks use `omd flow-probe <local-directory>` with `.omd/probes/flow.json` (probe-flow-v1).
Carry distinct samples through confirmation. Test touch, Tab with focused expectations, visible errors and retry
without losing input. Never test destructive or live actions.

When the screens are done:

1. Run `omd thin check <page|url>`. Fix blank screens, missing assets, broken layout, clipped text and dead controls.
   On local pages, reproduce headline clipping and overlapping controls at flagged widths. Retest after repair.
   Remove unneeded heading labels, explanatory lines and link arrows.
2. Capture each final screen with `omd thin shoot <page|url>`. Keep only final captures in `result/`.
   Review up to 16 together (`omd thin review <screens.png>... --viewport mobile`,
   then desktop, or frame for slides and print, without --comp). Open the overview. Check flagged pairs for duplicate information, preserving
   shared navigation and consistent layouts for the same task. If distinct tasks look interchangeable or the phone merely
   stacks desktop panels, recompose and recapture affected screens before review.
3. `omd thin packet`, then ask the cold eye. On Pi: `omd thin eye --run`. On Claude Code or Codex: spawn the
   `oh-my-design:internal-cold-eye` agent (the session's model; never name one) with only the packet folder path, and save its
   answer verbatim with `omd thin eye --record "<answer>"`. Do not explain the work to it.
4. Add this cycle to `.omd/thin/memo.md` under `## Cycle <n>`, in a few lines: what was learned, which assets survive,
   what not to do again. Put the cold eye's largest tell in your own words as a way of working to avoid; its smaller
   tells and comparison are context, not a fix list.
5. `omd thin close --keep <each surviving asset> --open "<how to open the result>"`, then continue with the Workflow.

## Rules

- The human decides only whether to go on. Every design choice is yours; never ask which idea, asset or layout.
- New work starts with drawn comps.
- Fonts and images only under free, unrestricted licences: OFL-1.1 fonts with their licence, images the project's
  own, generated for it, drawn in code or CC0.
- Never open `.omd/thin/archive/`. A new cycle carries the memo, the surviving assets, the chosen reference in
  `.omd/thin/reference/` and, for a redesign, the before-state and behaviour contract in `.omd/thin/before/`.
- No route, stage or review records: `omd thin` holds the whole state. A pass that finds nothing to improve changes
  nothing.

## Verification

What you tell the human matches `omd thin status`. The quality is not yours to grade: the cold eye says whether a tell
remains; the human says whether to go on.
