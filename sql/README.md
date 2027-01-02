# The database

Cupgrade uses one Supabase project (Postgres). Nothing here runs by itself: each file is run by hand in the Supabase SQL editor. To change the live database, write a new file, run it, and add it to the list below.

## All files, in order

To build the whole database in a new, empty Supabase project, run them in this order:

1. `base.sql`: owners, brews of accounts, suggestions, feedback, usage counts. Never run it on the live database.
2. `stats-v2.sql`, then `stats-v3-find.sql` up to `stats-v10-share.sql`, in the order of their numbers: the functions behind Usage stats
3. `limits-v1.sql`: how much visitors can send, against bots
4. `cafe-v1.sql`, then `cafe-v2.sql`: Cupgrade Cafe
5. `photo-v1.sql`: add a coffee from a photo, who may try it and the limits
6. Add yourself as owner (see the top of `base.sql`).

Not part of the live database: `backup-v1.sql` (weekly copies, not switched on yet) and `cafe-test.sql` (checks the cafe rules on a Postgres of your own).

The app finds the project through `SB` in `index.html`, `auth.js` and `cafe/cafe.js`. The settings for login emails and the allowed web addresses are in Supabase itself, under Authentication.

## Tables

| Table | One row is | Who can do what from the app |
| --- | --- | --- |
| `user_data` | One account, with all its brews | Each person only their own row |
| `suggestions` | Something a visitor added or asked for | Visitors can only add |
| `feedback` | One feedback message | Visitors can only add, owners read it in Usage stats |
| `events` | One usage count, without a name | Visitors can only add, owners see totals |
| `admins` | One owner of the app | Nobody |
| `stats_settings` | The start date and skipped phones of Usage stats | Owners, through a function |
| `photo_testers` | Email address of someone who may try adding a coffee from a photo | Nobody |
| `photo_reads` | One photo that was read: the answer, what was saved and the tokens used. Never the photo | Nobody |
| `cafe_…` | Teams, stores, bars, grinders, coffees, recipes and shots | Team members, see `cafe-v1.sql` |

A new table needs `enable row level security` and rules (`create policy`). Without them, anyone with the public key can read and change it.
