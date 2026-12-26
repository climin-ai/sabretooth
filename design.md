# Sabretooth design

**Sabretooth and [Mammoth](https://github.com/climin-ai/mammoth) are sibling bots built for Mothership Vibe.** Both sit in Vibe’s existing canvas and use the same avatar, motion and focus conventions. Mammoth notices opportunities to help. Sabretooth works toward a goal the developer has set and reports what passed, what failed and what needs a decision.

This adapts [Mammoth’s design](https://github.com/climin-ai/mammoth/blob/e3594ba7b5cda3e6d1ed569606c73d650fd3ce33c704d0785822f8626dd1f420/design.md) to the [Sabretooth PRD](./prd-sabretooth.md) and [platform reference](./reference.md). Vibe owns the conversation, composer, plans and approvals. Mission Control shows the goal, iteration timeline, verification evidence, budget and steering controls. Keep those details out of the floating avatar.

## Appearance

![Sabretooth looks from left to right, amber Cat, violet Hexagon, gold Star and turquoise Drop](./docs/bot-reference.png)

Start with **Cat** in amber `#FF962F`. Two ears and two short fangs distinguish it from Mammoth’s blue Clover, even in grayscale. The alternate looks are violet Hexagon `#A182FF`, gold Star `#FFD343` and turquoise Drop `#22D1BB`. Keep the selected look across hosts and goal states.

Use Mammoth’s glossy finish, soft edges, upper-left lighting and two dark oval eyes. Show one look at a time. The dark background, labels and four columns belong to this reference. The floating HUD is transparent, with no frame, picker, toolbar or second chat window.

## Where the bot lives

| Vibe window | Bot location | Replies and actions |
| --- | --- | --- |
| Visible | One 64 px avatar in the existing canvas | Keep conversation and approvals in Vibe. Link to the matching goal in Mission Control. Hide Sabretooth’s desktop HUD. |
| Minimized | One 96 px avatar in a transparent 144 px floating area | On deliberate activation, restore Vibe to the associated workspace and session. |
| Closed | The same floating avatar, owned by Sabretooth | Pause work that requires Vibe. Keep tracking active cloud jobs and spend. Reconnect on request and revalidate the target before dispatch. |

Treat an unfocused window as visible until minimized. Hide the old host before showing the new one. Preserve the goal, session and look. If both siblings are present, keep each bot bound to its own activity. A status change must never raise a window, take focus or grant permission.

Follow Mammoth’s drag, keyboard and pointer conventions. A drag moves the HUD without activating it. Pass clicks outside the bot through to the desktop. Keep a visible focus outline and an accessible name that includes the bot and current state.

## How the bot communicates

| Activity | Visible behavior |
| --- | --- |
| Idle or queued | Gentle gaze and blinking. Show the queue position in Mission Control when known. |
| Planning, executing, verifying or iterating | Use the working pose. After two seconds, show a 20 px thinking orb in Vibe’s activity line. Name the current stage in text. |
| Waiting for a cloud job | Settle to a quiet pose and clear the orb. Show the latest job status, spend and next poll in Mission Control. |
| Paused | Dim the face and close its eyes. Show why the goal paused and what can resume it. Mammoth’s privacy shutter operates independently. |
| Escalated | Lift once and settle. Show the blocker and choices in Mission Control. Leave the goal stopped until the developer decides. |
| Completed or aborted | Clear the working effect. Display the verified outcome or cancellation status in text. Only the Go engine can declare completion. |

Respect reduced motion. Use a still raised pose for an escalation. Color and movement alone cannot convey check results or distinguish a waiting job from a completed one. Keep Pause, Resume, Steer and Abort available through Mission Control. Clicking the avatar only opens the relevant context.

## Components and integration

The [React entry point](./apps/web/src/index.ts) adapts [Mammoth’s preview](https://github.com/climin-ai/mammoth/tree/e3594ba7b5cda3e6d1ed569606c73d650fd3ce33c704d0785822f8626dd1f420/apps/web) using the same package versions. The two repositories build independently. Keep changes to shared behavior compatible with both previews.

| Component | Package | Use |
| --- | --- | --- |
| [SabretoothBot](./apps/web/src/SabretoothBot.tsx) | `bot-avatars` | Draw the chosen silhouette and map goal states to poses. |
| HUD ring in SabretoothBot | `voice-ring` | Retain Mammoth’s 80 px face inside a 144 px ring for host-supplied voice activity. |
| [CanvasVoiceGlow](./apps/web/src/CanvasEffects.tsx) | `voice-glow` | Wrap Vibe’s existing composer only during an authorized voice interaction. |
| [CanvasThinkingOrb](./apps/web/src/CanvasEffects.tsx) | `thinking-orbs` | Show delayed progress in the existing status line. |

Voice effects are presentation hooks. Sabretooth never starts ambient capture or borrows Mammoth’s permissions. An optional escalation to Mammoth carries a redacted summary. Mammoth decides whether and when to speak.

### Preview and verification

From `apps/web`, run `npm ci`, then `npm run dev`. Try `?host=canvas&state=verifying`, `?state=waiting_async`, `?state=paused`, `?state=escalated` or `?look=hexagon&state=speaking`. The preview simulates speech levels and requests no hardware access. Run `npm run build` to type-check and bundle.

The preview has no native HUD, live goal engine or Vibe connection. Before shipping, test visible → minimized → closed → reopened with both siblings. Check that each appears once, keeps its own identity, restores the correct context and respects Vibe’s approvals. Pausing Sabretooth must leave Mammoth’s shutter unchanged.
