---
name: writing-video-script
description: Write Alade's short vertical facecam teleprompter scripts (about 75-80s) and matching social captions, in his spoken, connected style. Use for "write a video script", "day N script", teleprompter script, or Fizzy content cards. Covers twelve formats - My take, How to handle a situation, Why you need to care, Myth vs reality, Mistake I made, Before / after, Explain it simply, Tool or setup breakdown, News so what, Checklist, Reaction or teardown, Build in public.
---

# Writing video scripts (Alade's style)

Reference example: Fizzy card 296 ("Teleprompter script card example", account 6201324). The voice is a person talking to one person, not a list being read.

## Voice

- Speak to one person: "you", "your". Point at the reader and their situation ("your app has been down for three hours").
- Every sentence connects to the one before it. Use "and", "so", "that's why", "because", "then", "but". If two lines could be swapped without anyone noticing, connect them or merge them.
- No ordinal lists. Never "First, second, third, finally". Say "here are four things", then let each step lead into the next ("Then check...", "To make sure this never happens again...", "And because you'll forget one day...").
- Steps are not symmetrical. Some get a reason, some are one clause, one may get a small joke or the "why".
- Say the plain action. No metaphors the viewer cannot see ("close the door for next time"). Name the thing: "add .env to your .gitignore".
- Short spoken sentences, but joined. No stacked fragments ("Config files. Test scripts. Env files.").
- Read it out loud. If you stumble or wouldn't say it to a friend, rewrite it.
- Don't stack two connectors ("Then, so this never happens again"). Pick one: "Then, to make sure this never happens again, ...".

## Script format (teleprompter, CueCard style)

- One spoken line per paragraph (Fizzy `<p>`), pause at each line break.
- Delivery cues on their own line as `[cue ...]`, e.g. `[cue calm, almost whispering, then a cold stare into the lens]`. Cues are never read out.
- No section labels (HOOK, TEACH...) in the script. The cues carry the shape.
- Top note (italic): teleprompter, 75-80s, cues not read, recheck facts/prices before recording.
- Target 170-210 spoken words (about 75-80s with pauses). Over 220 words, cut.
- Anything to confirm before recording: put `[TODO: ...]` inline.

## Shape of a script

1. Hook: 1-3 lines, a claim or a scene aimed at "you". Cold, no greeting.
2. Why it happens or why it matters: 2-4 lines, calm, explaining.
3. The steps: "So here are N things ..." then N connected steps. The number must match the steps.
4. Close: one firm line that lands the idea, then "Save this video, and <do the thing> ..." as the call to action.

## Formats

**1. My take** - opinion on news or a trend.
- Hook states the take: "NVIDIA is about to make self-hosting normal, and here's why that's the real play."
- Give the facts that support it, then say plainly: "Here's my take: ...".
- Mark guesses as guesses ("that part is my guess").
- Steps are what the viewer should try or check this week.
- Close with "That's my take: ..." and ask a question ("tell me if you'd self-host").

**2. How to handle a situation** - a bad moment (down app, leaked key, 3am incident).
- Hook drops the viewer into the moment, present tense ("It's 3am, your phone buzzes...").
- Show the panic, then why it happens, then the fix as "here are N things to do right now".
- Close on relief or a firm warning.

**3. Why you need to care** - a risk the viewer is ignoring (backups never restored, health checks that lie).
- Hook is a question or uncomfortable claim ("You have backups, right? When did you last restore one?").
- Let the discomfort sit, explain why it fails silently, then the routine to fix it.
- Close with a line worth repeating ("A backup you've never restored is just a hope").

**4. Myth vs reality** - something devs believe that is wrong.
- Hook states the myth as if it's true, then flips it ("Your monitoring is all green. And nobody can log in.").
- Explain why the myth feels true, then what actually happens.
- Steps are the correct way to do it. Close on the corrected belief ("A 200 only means your server answered").

**5. Mistake I made** - a personal story, then the lesson.
- Hook is the mistake in one line, first person ("I pushed my API key to GitHub and thought deleting it was enough.").
- Tell what happened and what it cost, in order, connected. No blame on the viewer.
- Steps are what you do now, so they don't repeat it. Close with the lesson in one line.
- Only tell it if it's real. Put `[TODO: real detail]` where the true story goes.

**6. Before / after** - the bad setup versus the better one.
- Hook shows the "before" pain in one scene ("You use the best model for everything.").
- Describe the "before" briefly, then "here's what I do instead" for the "after".
- Steps are the after, in the order you'd set it up. Close with what changes (cost, bugs, time).

**7. Explain it simply** - one concept, plain words, one analogy the viewer can picture.
- Hook is the question people are afraid to ask ("Why does deleting a file from Git not delete it?").
- One analogy only, and it must be something visible. Then map it back to the real thing in one line.
- Fewer steps (2-3), or none. Close by saying the concept back in one plain sentence.

**8. Tool or setup breakdown** - what you use, why, and what it costs.
- Hook is the result the setup gives you ("I find any bug in thirty seconds. Here's the setup.").
- Name each tool, what it does for you, and its cost, connected by the flow of a real day, not a list of names.
- Say what you'd skip and who should not bother. Close with the cheapest way to start.
- Verify prices and free plans online before recording.

**9. News, so what** - something happened, and what it means for a solo dev.
- Hook is the news in one sentence with the number or name. Then "here's why you should care".
- Keep facts short and verified, then what changes for the viewer. Neutral, less opinion than My take.
- Steps are what to check or do this week. Close on the one thing to remember.

**10. Checklist** - fast "N things before X".
- Hook names the moment ("Before you deploy, do these 5 things.").
- Each step gets one clause and one reason, connected with "then" and "and". Never bare fragments.
- Close with the cost of skipping it, then "Save this video".

**11. Reaction or teardown** - react to a tweet, repo, tool or piece of advice.
- Hook quotes or names the thing and gives the verdict ("This advice will get your database wiped.").
- Say what it gets right first, then what breaks, then what to do instead.
- Attack the advice, never the person. Put `[TODO: link or source on screen]` when the video needs it.
- Close with the safer version in one line.

**12. Build in public** - this week's progress.
- Hook is one number or one result ("Week 7: 0 downtime, 3 bugs found before users did.").
- Then what you did, what went wrong, and what you learned, in order and connected.
- Steps are optional. If used, they're what the viewer can copy. Close with what's next and a question.
- Numbers must be real. Use `[TODO: real number]` until filled.

## Captions (per platform, same voice)

- Instagram: 1 hook line, a connected paragraph with the steps, a save CTA, 5-6 hashtags. Open with "here are N things you need to do right now" when it is a how-to.
- LinkedIn: hook, why it happens, the steps in flowing sentences (not a numbered list of fragments), CTA, 3-4 hashtags.
- Facebook: conversational, 2-3 short paragraphs, CTA "Watch the video and save it".
- TikTok: 1-2 sentences plus "Save this." and 3-4 hashtags.
- Numbers of steps in the caption must match the script.

## Facts

Verify prices, dates and product claims online before writing them. Cite the change and the reason, and label inference as inference.
