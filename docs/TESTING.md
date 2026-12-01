# Test plan

## Automated

- `npm test`: vector determinism/norm, signature preferences, moderation, saved-thought deduplication, one reply, local deletion including unsent drafts.
- `npm run test:api`: 10 tests covering health, Pydantic rejection, semantic ranking, privacy of two room halves, shared solution, invalid tokens, cloud access guard, fallback generation, real letter delivery/reply limits and deletion, and explicit consent/preferences.
- `npm run typecheck`: strict TypeScript checks.
- `npm run build`: production compilation and static rendering of every route.
- `npm audit --omit=dev`: dependency security audit.

## Browser acceptance checklist

### First visit
1. Open `/` in a clean browser. Intro is skippable; revisiting in the same tab does not replay it.
2. Start onboarding. Begin is disabled until adult attestation.
3. Answer all questions; go back and revise one. Choose three contrasts.
4. Select quotes by keyboard and mouse; reveal another set; selected items remain selected. Alternatively skip.
5. Signature should reflect answer/quote themes and explicitly avoid diagnosis.

### Threadboard / engine
1. Keep a thought, refresh the page and find it in Thoughts That Stayed.
2. Interpret a thought; Escape closes the modal and restores focus.
3. Run a semantic query. Expect three editorial artifacts and an accurate method label.
4. Filter thoughts/letters. Keep an echo and find it in Coincidences.
5. Try “If We Had Met”; output remains labeled fiction.
6. Block a sample profile; it disappears. Review/unblock in Safety.
7. A reveal request never exposes a sample identity.

### Paths
1. Add Chandigarh, 2023. No comparison until explicit consent.
2. Trace overlaps. Same place/year fields are confirmed; no meeting is asserted.
3. Change to 2021 and observe inferred-only time evidence.
4. Use an unrelated city and expect an honest empty result.
5. Delete an event; comparison resets. No exact location API should be called.

### Letters
1. Open an envelope; editorial labeling stays visible.
2. Save a reply, reload and verify the reply form is replaced by the saved reply.
3. Block sender; their letters disappear. End thread; it remains closed after reload.
4. Compose an original letter. Feedback must not change its text. Confirm saves only a local outbox artifact.
5. Include a sample email address; contact filter rejects sharing.
6. Report a letter; a local unreviewed report appears in Safety.

### Real shared letterbox — explicit opt-in
1. In two separate browser profiles, create local adult profiles and opt in at the bottom of `/letters`. This uploads only what you explicitly submit through the shared composer.
2. Select a shared theme, send from A, and check B’s letterbox. No participant means a pending letter, not fake delivery.
3. Reply from B, check A, then attempt a second reply: it must be rejected.
4. Close/block/report a real thread. Reports are server-recorded but not staffed.
5. Turn off letter receiving in privacy settings; new assignments must stop.
6. Erase the shared letterbox. Sent letters and the participant’s received-letter replies must be removed.

### Mystery — genuine two-person test
1. Create a room in tab A. It should display “1/2 connected,” a room code, and only the row clue.
2. In tab B open `/map-game`, paste that code and join. B sees only the column clue.
3. Exchange clues through shared chat. Drag a token or click a map square.
4. One correct mark does not solve the map. Both correct marks unlock completion in both tabs.
5. Open Thread Map and Archive; completed mystery appears.
6. A third join should be rejected. An invalid token/origin must not access a private clue.
7. Leave the room. Use local companion mode; make sure the companion is never represented as a real person.

### Retention / privacy
1. Reopen Daily Thread on the same local date; the thought should not change.
2. Mark read and disable notification categories. Full opt-out produces a quiet list.
3. Unsent room: save, reload and delete. Nothing is published.
4. Seven-day reflection only counts dated local actions, not all-time totals.
5. Export JSON. Confirm its contents include local private data; handle the file appropriately.
6. Delete profile with DELETE. All drafts, letters, replies, reports, activity and preferences are cleared.
7. Optional cloud: only run with a test Supabase project. Verify one account cannot read another snapshot, restore works, and remote deletion is independent from local deletion.

### Accessibility and responsive review
- Check 375, 768, and 1280 CSS-pixel widths; cards should stack and desktop navigation should become the mobile drawer.
- Traverse quotes, map nodes, room grid, nav and dialogs by keyboard. Dialog focus must stay inside; Escape closes.
- Emulate reduced motion: no ambient cursor thread movement or essential animation delay.
- Turn network off after initial load: no-key browser fallbacks should keep local discovery/letters/maps usable. Real rooms require the backend and do not fake online presence when disconnected.

External credentials were not supplied: live provider, Supabase RLS execution, database, and cloud deletion require a configured staging project and are not included in the verified-results claim.
