# MindBloom

A React + Vite wellbeing project. Existing features are preserved and expanded with mood recommendations, mood calendar and weekly insights, follow-up mood check-ins, meditation soundscapes, a movement-ideas page, and gentle wellness streaks and badges.

## Run locally

1. Install Node.js (18 or newer).
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev` and open the local URL printed by Vite.

## New features

- **Mood recommendations:** suggestions adapt to the selected mood and optional reason.
- **Mood calendar:** select a date to review saved mood notes.
- **Weekly insights:** average mood, most common mood, reported influences, and follow-ups.
- **Before/after check-in:** record which suggested activity was tried and how the user feels afterward. This is self-reported and does not imply a guaranteed effect.
- **Meditation soundscapes:** Rain, Ocean and Forest-style ambient audio are synthesized locally by the browser using Web Audio. Press Play to start; browser audio requires a user gesture.
- **Movement Ideas:** general, non-weight-based movement suggestions based on current energy level.
- **Wellness streaks and badges:** mood check-ins, new journal entries and completed meditation sessions contribute to progress.

## Notes

- Project data is stored in browser localStorage; it is a front-end demo, not secure production authentication or cloud sync.
- The movement page intentionally does not use BMI to prescribe exercise. BMI interpretation for people under 18 is different from adult BMI and should not be used as a standalone fitness target. The movement suggestions are general options; choose comfortable activities and stop if something hurts.
- The ambient sound is generated in the browser, so no external music account or audio download is required.
