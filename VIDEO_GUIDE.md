# Supabase Tasks CRUD Video Guide

Follow these sections in order while recording. The existing Expo Router setup,
task route, task service location, and task UI were reused. Axios, Redux state,
Redux Saga workers, the edit/delete dialogs, and this guide are new.

## 1. Show the folder structure and explain each layer

Open the project tree and point out:

- `src/app/`: Expo Router screens and layouts. The existing task screen remains
  at `src/app/(tabs)/tasks.tsx`.
- `src/components/`: reusable presentation components from the existing app.
- `src/lib/axios.js`: shared Axios configuration for Supabase REST requests.
- `src/service/supabaseService.js`: task REST API functions.
- `src/store/actions/taskActions.ts`: Redux action names and creators.
- `src/store/reducers/taskReducer.ts`: initial task state and state transitions.
- `src/store/sagas/taskSagas.ts`: async workers and watchers for CRUD requests.
- `src/store/index.ts`: Redux store and Saga middleware setup.
- `src/types/task.ts`: TypeScript task and update types.

No files were moved or renamed. The new store subfolders were added because the
project did not previously have Redux, action, reducer, or saga folders.
The existing `src/lib/supabase.js` was left in place, but the CRUD service now
uses the Axios REST client instead of importing that Supabase JS client.

## 2. Present Axios configuration and API functions

Open `src/lib/axios.js`. Show that it reads the existing
`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` environment variables
and uses `/rest/v1` as the base URL. It sends `apikey` with the publishable key.
`Authorization` is added only when `EXPO_PUBLIC_SUPABASE_AUTH_TOKEN` contains a
real JWT. The configured publishable key is not a JWT, so it must not be sent as
`Bearer`; without a Supabase Auth session, the publishable key is used on its
own and RLS evaluates the request as `anon`.

Then open `src/service/supabaseService.js` and show:

- `getTasks`: reads task rows ordered by `created_at`.
- `addTask`: inserts a title and asks Supabase to return the inserted row.
- `updateTask`: updates the title or `is_done` value and returns the row.
- `deleteTask`: deletes by `id` and requests the affected row.

All write calls send `Prefer: return=representation`. Axios errors are handled
by the saga workers and shown in the task screen.

## 3. Show how state is initialized and updated

Open `src/store/reducers/taskReducer.ts`. Explain that the initial state has
`tasks`, `loading`, `error`, and `connected`. Request actions mark the state as
loading; success actions update the task collection; failure actions store a
visible error.

## 4. Present asynchronous CRUD handling

Open `src/store/sagas/taskSagas.ts`. Show the four workers that call the service
functions and dispatch success/failure actions. The watcher for retrieval uses
`takeLatest`; create, update, and delete use `takeEvery`.

Then open `src/store/index.ts` to show the reducer, Saga middleware, and root
saga setup.

## 5. Show dispatched actions and displayed data

Open `src/app/(tabs)/tasks.tsx`. Point out the initial fetch dispatched when the
screen appears, plus the create, update, and delete request actions. Explain
that the task list and loading/error indicators come from Redux selectors.
Demonstrate adding a title, changing a title, toggling completion, and confirming
a delete.

## 6. Show Supabase setup and table structure

Open `.env.example` to show the variable names. Copy it to a local `.env` and
fill in the project's URL and **publishable/anon** key; never put a
`service_role` or secret key in a mobile app. If the app later uses Supabase
Auth, configure the actual user's JWT through the auth session rather than
reusing the publishable key as a bearer token. The existing local `.env` is
ignored by `.gitignore`.

The provided existing `public.tasks` table is:

| Column | Type | Constraint/default |
|---|---|---|
| `id` | `bigint` | identity, primary key |
| `title` | `text` | not null |
| `is_done` | `boolean` | not null, default `false` |
| `created_at` | `timestamptz` | default `now()` |

No table was created or changed by this implementation. The existing app's
`AuthContext` is local/mock authentication, not Supabase user authentication.
If the project has no suitable policy and you only need a temporary anonymous
classroom demo, an administrator could use this broad policy after checking
existing policies:

```sql
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "demo_public_tasks_crud"
ON public.tasks
FOR ALL
TO anon
USING (true)
WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tasks TO anon;
```

This makes task data publicly readable and writable by anyone with the app and
project URL. It is **not safe for production**. For production, implement real
Supabase Auth and owner-scoped policies; the current table has no owner column,
so a secure per-user policy needs a schema/auth design first. Do not apply the
demo policy if the project already has an intentional policy setup.

## 7. Demonstrate each operation in the app and Supabase

With the app connected to the existing Supabase project:

1. Retrieve: open Tasks, wait for the list, and show the same rows in the
   Supabase table editor.
2. Add: enter a title, add it, then refresh the table editor and show the new
   row and generated `id`/`created_at`.
3. Modify: edit the title and toggle completion; refresh the table editor and
   show both persisted values.
4. Delete: choose Delete, confirm, then refresh the table editor and show that
   the row is gone.

If a request fails, show the error on screen and check the URL, publishable key,
table grants, and RLS policies. Live Supabase requests must be tested with the
project's own credentials; a local build alone does not prove database access.

## 8. Show the source files and how they work together

Revisit the files in this sequence: `src/lib/axios.js`,
`src/service/supabaseService.js`, `src/store/actions/taskActions.ts`,
`src/store/reducers/taskReducer.ts`, `src/store/sagas/taskSagas.ts`,
`src/store/index.ts`, `src/app/_layout.tsx`, and
`src/app/(tabs)/tasks.tsx`. Summarize the path: screen dispatches an action,
Saga calls the Axios service, the reducer stores the result, and React Redux
renders the updated state.
