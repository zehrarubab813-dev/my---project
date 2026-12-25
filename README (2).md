# 1Now Damage Claim Desk

Independent assessment prototype. Not an official 1Now integration.

**Problem:** an operator finds damage after a rental and needs to document it, know what to do next, and follow the claim until it is closed.

**Run:** open `index.html` in a browser. **Test:** `node test.js`.

## Assumptions
- Deadlines count from trip end and are editable mock values, not Turo or insurer rules.
- A claim is checked against the deadline until it is submitted, then its checks and route are frozen.
- "Same damage" means the same booking, damage type and location.
- Turo bookings are never charged directly. Amounts are in USD.
- "Submitted" on an escalated claim means handed to a person.

## Limitations
- Nothing is sent or filed; bookings, deposits and protection are mock data.
- Only photo file names are saved. Previews disappear after leaving the form.
- A claim's details and photos cannot be edited after creation.
- Pre-existing damage is found by booking records or the operator's checkbox, not image analysis.
- One browser only, with no accounts or sync.
