# Database setup

The database schema is in `migrations/`. Run the files in order.

| File | What it does |
| --- | --- |
| `0001_schema.sql` | Creates all tables, indexes, triggers, and row level security. Safe to run again. |
| `0002_seed_catalog.sql` | Loads the 8 categories, 17 experiments, simulator keys, and default Java examples. Safe to run again. |
| `0003_activity.sql` | Adds the attempt type (simulation or Java run) used by progress and history. Safe to run again. |
| `0004_admin.sql` | Adds the admin statistics and activity functions. Admins only. Safe to run again. |
| `0005_command_examples.sql` | Replaces the Java examples with versions that read input (commands or values). Safe to run again. |
| `0006_simple_examples.sql` | Replaces all 17 Java examples with simple question-and-answer programs. Safe to run again. |
| `0007_manual_examples.sql` | Replaces all 17 Java examples with the programs from the DSA Lab Manual. Use this one. Safe to run again. |

## Run in the Supabase dashboard (simplest)

1. Open your project, then **SQL Editor → New query**.
2. Paste the full contents of `0001_schema.sql` and click **Run**. You should see "Success".
3. New query: paste `0002_seed_catalog.sql` and click **Run**.
4. New query: paste `0003_activity.sql` and click **Run**.
5. New query: paste `0004_admin.sql` and click **Run**.
6. New query: paste `0005_command_examples.sql` and click **Run**.
7. New query: paste `0006_simple_examples.sql` and click **Run**.
8. New query: paste `0007_manual_examples.sql` and click **Run**.
9. Check: **Table Editor → experiments** should show 17 rows.

## Sign-in options

Google sign-in and email codes need a few settings in the dashboard. See `AUTH_SETUP.md` in the project root.

## Make yourself an admin

Admins can edit experiments. Run this once, with your email:

```sql
update public.users set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

Sign out and back in to refresh the role.

## What the security rules do

- **Catalog** (categories, experiments, steps, simulations, code examples): students can read published items only. Only admins can write.
- **Attempts and sessions:** students create and read their own rows. Admins can read all rows.
- **Progress:** students can only read their own progress. The database updates it automatically from attempts, so students cannot write it directly.
- **Users:** students can read and rename their own profile. Roles cannot be changed from the app.

## Tables

| Table | Purpose |
| --- | --- |
| `users` | Profile and role, one row per auth user |
| `categories` | The 8 topic categories |
| `experiments` | The 17 practicals (number, title, aim, complexity) |
| `experiment_steps` | Theory and algorithm text, in order (for later use) |
| `simulations` | Which simulator each experiment uses |
| `code_examples` | Java programs shown in the workspace |
| `experiment_attempts` | Each run or completion a student records |
| `user_progress` | One row per student and experiment, kept up to date by a trigger |
| `user_sessions` | Login sessions, for admin activity views |

All primary keys are UUIDs. Foreign keys cascade on delete, except categories, which cannot be deleted while experiments still use them.
