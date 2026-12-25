# 1Now First Week Setup Companion

Independent assessment prototype. Not an official 1Now integration; all setup steps, rules and timings are invented.

## Problem
A new operator does not know what to do next, what blocks the first booking, or when to ask for help.

## Run
Open `index.html` in a browser. Tests: `node test.js`.

## Assumptions
- Turo-only hosts skip agreement, renter verification and payments, assuming Turo handles them.
- One valid vehicle and one daily price for all cars is enough for a first booking.
- "At risk" means 48 hours without operator activity.
- Fixes come from simple keyword rules. Anything unmatched goes to support.

## Limitations
- One operator, one browser. The support view is not a separate account and nothing is sent.
- Payment review and test booking are simulated.
- Keyword rules can suggest the wrong fix; "Still not working" escalates it.
- Flags update when the page redraws. There are no reminders.
- The page loads a font from Google Fonts and falls back to a system font offline.
