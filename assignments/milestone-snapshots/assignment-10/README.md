# CampusStore 🎒

A campus-essentials browsing app for **Riverside Campus** students: stationery, snacks, study gear, bottles and room essentials. Built with **Expo SDK 58 + Expo Router + TypeScript**, it began on local mock data and now reads a live, read-only **Supabase (PostgreSQL)** catalogue.

> This is a **browsing** app, not a shop: **ADD** only shows a product-specific "cart coming soon" alert. There is no cart, login, payments or persistence.

All ten assignments live in **one project**, and each builds on the previous one. This README has one section per assignment, in order, each with its requirements, how they were met, screenshots, a demo video and test scenarios.

| Brief | Assignments | Jump to |
|---|---|---|
| [`assignments/1.md`](https://github.com/mrinal1224/React-Native-2028/blob/main/assignments/1.md): Class 1 & 2 | A1–A5 | [A1](#assignment-1--foundation-campusstore-home) · [A2](#assignment-2--interactive-home--data-driven-categories) · [A3](#assignment-3--category-navigation) · [A4](#assignment-4--product-data-and-reusable-cards) · [A5](#assignment-5--complete-campusstore-browsing-experience) |
| [`assignments/2.md`](https://github.com/mrinal1224/React-Native-2028/blob/main/assignments/2.md): Week 3 backend | A6–A10 | [A6](#assignment-6--build-the-campusstore-database) · [A7](#assignment-7--seed-and-query-a-real-campus-catalogue) · [A8](#assignment-8--secure-and-test-the-campusstore-data-api) · [A9](#assignment-9--connect-expo-and-load-live-categories) · [A10](#assignment-10--complete-the-live-product-catalogue) |

Other sections: [Final UI](#final-ui-quick-commerce-refresh) · [Setup](#setup--run) · [Hosted Supabase checklist](#hosted-supabase-checklist) · [Architecture](#final-architecture) · [How the evidence was captured](#how-the-screenshots-and-videos-were-captured) · [Known limitations](#known-limitations) · [Milestone snapshots](#milestone-snapshots-and-tags)

---

## Setup & run

**Requirements:** Node 20+, and either Docker Desktop (for the local Supabase stack) or a free hosted Supabase project.

```bash
npm install
```

### 1. Database: pick ONE

**Option A: local Supabase (used for every screenshot in this README)**

```bash
npx supabase start          # starts Postgres + Data API + Studio in Docker (config: supabase/config.jsonc)
npx supabase status         # prints API URL (http://127.0.0.1:54321) and the PUBLISHABLE key
```

**Option B: hosted Supabase project:** follow the step-by-step [Hosted Supabase checklist](#hosted-supabase-checklist).

Then run the SQL files **in this order** (in the Supabase **SQL Editor**, or with `psql`):

| Order | File | Milestone | Purpose |
|---|---|---|---|
| 1 | [`database/schema.sql`](database/schema.sql) | A6 | tables, constraints, RLS on |
| 2 | [`database/seed.sql`](database/seed.sql) | A7 | 6 categories + 14 products (idempotent) |
| 3 | [`database/seed-manual-row.sql`](database/seed-manual-row.sql) | A7 | the 15th product. Normally added by hand in the Table Editor; run this only if you skip that step |
| 4 | [`database/permissions.sql`](database/permissions.sql) | A8 | read-only grants + SELECT policies |
| – | [`database/queries.sql`](database/queries.sql) | A7 | query exercises (read-only, apart from one targeted image update) |

### 2. Environment variables

```bash
cp .env.example .env
```

```dotenv
EXPO_PUBLIC_SUPABASE_URL=      # e.g. http://127.0.0.1:54321 or https://<project>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=      # the PUBLISHABLE key (sb_publishable_…). Never the secret/service-role key
```

`.env` is git-ignored. Restart Expo after changing it, because `EXPO_PUBLIC_*` values are inlined when the bundle is built.

> **Running on a real phone with the local stack:** `127.0.0.1` on the phone means the phone itself. Use your computer's LAN IP (`http://192.168.x.x:54321`) or a hosted project instead.

### 3. Run

```bash
npx expo start        # press a (Android), i (iOS), w (web), or scan the QR code with Expo Go
npm run typecheck     # tsc --noEmit
npm run lint          # expo lint
```

### Hosted Supabase checklist

Every file needed is in this repo. The steps below move the same database onto a free hosted project.

1. **Create the project** at [supabase.com](https://supabase.com) → *New project*. Keep the database password in a password manager. It is **never** used by the app.
2. **Schema (A6):** *SQL Editor* → paste [`database/schema.sql`](database/schema.sql) → **Run**.
3. **Constraint tests (A6):** paste [`database/tests/a6-constraint-tests.sql`](database/tests/a6-constraint-tests.sql). The SQL Editor stops at the first error, and every "expect ERROR" statement is meant to fail. So highlight **one statement at a time** and use *Run selected*, screenshotting each error.
4. **Seed (A7):** run [`database/seed.sql`](database/seed.sql) **twice**. The second run must report 0 new rows.
5. **Manual row (A7):** *Table Editor → products → Insert → Insert row*. Fill in the values below and save:

   | Field | Value |
   |---|---|
   | name | `Cotton Bath Towel` |
   | image | the URL in [`database/seed-manual-row.sql`](database/seed-manual-row.sql) |
   | quantity | `1 towel · 70×140 cm` |
   | price | `249` |
   | stock | `18` |
   | category_id | the id of *Room Essentials* |
6. **Queries (A7):** run [`database/queries.sql`](database/queries.sql) and screenshot each result.
7. **Permissions (A8):** run [`database/permissions.sql`](database/permissions.sql) twice, then [`database/tests/a8-verify-permissions.sql`](database/tests/a8-verify-permissions.sql).
8. **Keys:** *Project Settings → API Keys*. Copy the **Project URL** and the **Publishable key** (`sb_publishable_…`) into `.env`. Never use the secret key.
9. **Postman (A8):** `npm run test:api` runs the whole collection against the project in `.env` with Newman and saves a **redacted** log to `database/evidence/hosted/`. The `is_available` demo works like this:
   - run `update public.products set is_available = false where name = 'Cold Coffee Can';` in the SQL Editor, then `npm run test:api -- --hidden` (expects 0 rows)
   - set it back to `true`, then `npm run test:api -- --restored` (expects 1 row)

   You can also import the two files in [`postman/`](postman) into the Postman app and fill `baseUrl` and `publishableKey` in the environment. Don't export the environment with the key filled in.
10. **App:** `npx expo start`, scan the QR code with Expo Go. A hosted URL works on a real phone without any LAN-IP change.

### Hosted deployment: done ✅

The **CampusStore : React-Native** project (`uxzuipodyxqqfkmrhgkf`, region ap-southeast-1) was set up entirely with the **Supabase CLI**: `supabase link`, then `supabase db query --remote` for every SQL file. That runs SQL over the Management API, so no database password was needed. Each statement was sent separately and its result saved. All output is in [`database/evidence/hosted/`](database/evidence/hosted), with the key redacted.

| Step | Result | Evidence |
|---|---|---|
| A6 schema | tables, constraints, RLS created | [`a6-schema-run.txt`](database/evidence/hosted/a6-schema-run.txt) |
| A6 constraint tests | generated id ✅. NULL name, forced id, orphan FK, negative price and delete-with-products all **rejected**. Tables still empty afterwards | [`a6-constraint-tests.txt`](database/evidence/hosted/a6-constraint-tests.txt) |
| A7 seed ×2 | 6 categories / 14 products after **both** runs (no duplicates). Category ids 5–10 | [`a7-seed-run.txt`](database/evidence/hosted/a7-seed-run.txt) |
| A7 15th product | "Cotton Bath Towel" added with [`seed-manual-row.sql`](database/seed-manual-row.sql), the SQL twin of the Table Editor insert. The CLI cannot click through the dashboard; the Table Editor version is shown in the local A7 screenshots | [`a7-manual-row.txt`](database/evidence/hosted/a7-manual-row.txt) |
| A7 queries | same results as local: 6 / 15 / 4 / 2 / 5 rows, Exam Kits = 0, Q7 `UPDATE` hits exactly 1 row | [`a7-queries.txt`](database/evidence/hosted/a7-queries.txt) |
| A8 permissions ×2 | exactly 2 SELECT policies, RLS on, `anon`/`authenticated` = SELECT only | [`a8-permissions-run.txt`](database/evidence/hosted/a8-permissions-run.txt) · [`a8-verify-permissions.txt`](database/evidence/hosted/a8-verify-permissions.txt) |
| A8 Postman (`npm run test:api`) | **21/21** full run. Hidden product → 0 rows (2/2), restored → 1 row (2/2) | [`postman-full.txt`](database/evidence/hosted/postman-full.txt) · [`postman-hidden.txt`](database/evidence/hosted/postman-hidden.txt) · [`postman-restored.txt`](database/evidence/hosted/postman-restored.txt) |
| A8 denied writes | PATCH and POST with the publishable key → **401 `permission denied for table products`**, price unchanged | [`a8-request-response.txt`](database/evidence/hosted/a8-request-response.txt) |
| Security advisor | Supabase's auto-RLS helper `rls_auto_enable()` was callable by `anon`. EXECUTE was revoked, and `supabase db advisors` now reports **0 issues** | [`a8-advisor-fix.sql`](database/evidence/hosted/a8-advisor-fix.sql) · [`.txt`](database/evidence/hosted/a8-advisor-fix.txt) |
| A9/A10 app | `.env` points at the hosted project. The app loads categories and products from `uxzuipodyxqqfkmrhgkf.supabase.co` | [`docs/screenshots/hosted/`](docs/screenshots/hosted) |

Product ids on the hosted project differ from the local ones (e.g. Cold Coffee Can is 10 instead of 8). Nothing depends on them, because every query and test resolves rows by name.

---

## Final architecture

### Navigation flow

```text
Root Stack  (src/app/_layout.tsx)
├── (tabs)  — native tab navigator (src/app/(tabs)/_layout.tsx)
│   ├── Home     (index.tsx)    search preview + live category grid
│   └── Explore  (explore.tsx)  store info
└── category/[id]  — ONE dynamic screen for every category, pushed on top of the tabs
       Home ── tap CategoryCard ──► router.push({ pathname: '/category/[id]', params: { id } })
       category/[id] ── Back ──► Home (tabs still there)
```

### Folder tree

```text
campusstore-mobile/
├── database/
│   ├── schema.sql              A6  tables, constraints, RLS
│   ├── seed.sql                A7  batch seed (idempotent)
│   ├── seed-manual-row.sql     A7  SQL twin of the Table Editor insert
│   ├── queries.sql             A7  query exercises
│   ├── permissions.sql         A8  grants + SELECT policies
│   ├── tests/                  A6 constraint tests, A8 privilege checks
│   └── evidence/               captured psql / Postman output (no credentials)
├── postman/                    A8 collection + environment (values left empty)
├── utils/
│   └── supabase.ts             A9  Supabase client (publishable key from .env)
├── src/
│   ├── app/
│   │   ├── _layout.tsx         root Stack
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx     tab navigator
│   │   │   ├── index.tsx       Home
│   │   │   └── explore.tsx     Explore
│   │   └── category/
│   │       └── [id].tsx        dynamic category screen
│   ├── components/
│   │   ├── CatalogImage.tsx    remote photo + graceful fallback (shared by every card)
│   │   ├── CategoryCard.tsx
│   │   ├── ProductCard.tsx
│   │   ├── app-tabs.tsx        native tabs (Android/iOS)
│   │   └── app-tabs.web.tsx    bottom tab bar for the web build
│   ├── constants/colors.ts
│   ├── types/
│   │   ├── category.ts
│   │   └── product.ts
│   └── utils/show-alert.ts     Alert.alert on device, window.alert on web
├── scripts/run-postman.mjs     `npm run test:api`: Newman run with a redacted log
├── supabase/config.jsonc       local Supabase stack config (no secrets)
├── docs/IMAGE_CREDITS.md       source + licence of every product/category photo
├── docs/screenshots/a1 … a10   evidence screenshots per assignment
├── docs/screenshots/final      final UI walkthrough
├── docs/videos/                demo videos per assignment
├── .env.example                blank placeholders
└── README.md
```

### TypeScript models (final)

```ts
// src/types/category.ts
export type Category = { id: string; name: string; image: string };

// src/types/product.ts
export type Product = {
  id: string;           // DB bigint → normalized to string for routes/keys
  name: string;
  image: string;
  category_id: string;  // → Category.id
  quantity: string;     // pack size text, e.g. "Pack of 4 · 280 g"
  price: number;        // numeric rupees; "₹" is added only in the UI
};
```

### Database schema (one-to-many)

```text
public.category  (1)                         public.products  (many)
──────────────────────────────────           ──────────────────────────────────────────────
id          bigint PK, identity   ◄───────── category_id   bigint NOT NULL
name        text NOT NULL UNIQUE                           FK → category.id ON DELETE RESTRICT
image       text NOT NULL                    id            bigint PK, identity
created_at  timestamptz default now()        name          text NOT NULL
                                             image         text NOT NULL
                                             quantity      text NOT NULL
                                             price         numeric(10,2) NOT NULL CHECK (price >= 0)
                                             stock         integer default 0 CHECK (stock >= 0)
                                             is_available  boolean default true
                                             created_at    timestamptz default now()
                                             UNIQUE (category_id, name)
```

Each product points to exactly one category through `products.category_id → category.id`, and a category can have many products. The foreign key makes orphaned products impossible. `ON DELETE RESTRICT` stops anyone deleting a category that still has products.

### Security model

| Layer | What it decides | CampusStore setting |
|---|---|---|
| **Table exposure** | Can the Data API reach the schema/table at all? | `public` schema exposed. New tables are **not** auto-exposed (`auto_expose_new_tables: false`), so access must be granted explicitly |
| **Privileges (GRANT)** | Which **operations** a role may run | `anon` and `authenticated`: **SELECT only** on `category` and `products`; INSERT/UPDATE/DELETE revoked |
| **Row Level Security** | Which **rows** an allowed operation sees | RLS **on** for both tables. Policies: all categories readable; products readable only `where is_available = true`. No write policies |

The app ships only the **publishable key**. That key is safe in a mobile bundle because it carries just the `anon` role's rights, and those are read-only. The **database password** and the **secret / service-role key** bypass these rules, so they must never appear in the app, in Postman exports or in the repository.

---

## How the screenshots and videos were captured

- The app was run with **Expo web** (`npx expo start --web`) in a **390×844 phone viewport** (plus 320×568 for the small-phone check in A1). Screens and videos were recorded with Playwright's headless Chromium. Every interaction in the videos (typing, tapping, Back, tabs) is a real interaction with the running app.
- **Alerts:** React Native's `Alert.alert` does nothing on react-native-web. So [`src/utils/show-alert.ts`](src/utils/show-alert.ts) calls `Alert.alert` on Android/iOS and `window.alert` on web. Headless browsers don't draw native dialogs, so for the recordings the capture script swapped `window.alert` for an on-page dialog that shows the **exact title and message the app passed**. On a phone you see the native alert.
- **Backend:** a local Supabase stack (`npx supabase start`) stood in for a hosted project: same Postgres, Data API (PostgREST), RLS, publishable keys and Studio. Studio screenshots come from `http://127.0.0.1:54323`.
- **Postman:** the collection in [`postman/`](postman) was run with **Newman**, Postman's official command-line runner, and its output is saved as evidence. Importing the collection and environment into the Postman app gives the same requests.
- **Keys:** no key or token appears in any screenshot, evidence file or committed file. The Studio "Connect" screenshot shows the key text replaced with `•••••• (redacted)`.

---

# Week 1 — `1.md` (Class 1 & 2)

## Assignment 1 — Foundation: CampusStore Home

**Concepts:** Expo, View, Text, SafeAreaView, StyleSheet, Flexbox, ScrollView, TextInput · 🎬 **Demo:** [`docs/videos/a1-demo.webm`](docs/videos/a1-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | Expo app renders a CampusStore Home | `src/app/index.tsx` (moved to `(tabs)/index.tsx` in A3) |
| 2 | Header: app name, tagline, campus location, horizontal row | Brand row (`flexDirection: 'row'`: logo badge + "CampusStore" + "Ready for your next class"). Location row with "📍 Riverside Campus · Hostel Block C" and an "Open till 10 PM" chip (`justifyContent: 'space-between'`) |
| 3 | Search `TextInput` with informative placeholder | "Search pens, snacks, bottles, lab gear…" (uncontrolled in A1) |
| 4 | ScrollView with "Shop by Category" title + intro | Whole screen in a `ScrollView`. Section title, intro text, quick-facts row and exam-week tip card |
| 5 | `StyleSheet.create` for padding, alignment, contrast, colours, fonts | One `styles` object per screen + shared palette in `src/constants/colors.ts` |
| 6 | Safe area, no raw text in `View` | `SafeAreaView` from `react-native-safe-area-context`. Every string is inside `<Text>` |

<p>
<img src="docs/screenshots/a1/01-home-top.png" width="200" alt="A1 home">
<img src="docs/screenshots/a1/03-search-typing.png" width="200" alt="A1 typing in search">
<img src="docs/screenshots/a1/05-small-phone.png" width="200" alt="A1 small phone">
<img src="docs/screenshots/a1/06-small-phone-scrolled.png" width="200" alt="A1 small phone scrolled">
</p>

**Test scenarios:** the app opens without a crash and header, search and category section are visible ✅ · on a 320×568 phone the text wraps and stays readable, and the ScrollView scrolls ✅ · the Explore tab opens ✅ · all text is in `Text` and styles are organized ✅
More: [all A1 screenshots](docs/screenshots/a1)

---

## Assignment 2 — Interactive Home + Data-Driven Categories

**Concepts:** useState, controlled TextInput, conditional rendering, Pressable, Image, type aliases, typed arrays, props/callbacks, map · 🎬 **Demo:** [`docs/videos/a2-demo.webm`](docs/videos/a2-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | `searchQuery` state, `value`/`onChangeText`, clear button only when non-empty | `const [searchQuery, setSearchQuery] = useState('')`. The ✕ `Pressable` renders only when `searchQuery.length > 0` |
| 2 | "Searching for: …" when `trim()` is non-empty, no filtering | `{trimmedQuery.length > 0 && <Text>Searching for: {trimmedQuery}</Text>}`. A spaces-only query shows no preview |
| 3 | `src/data/categories.ts` exports `Category` type + ≥4 categories | 5 original categories: Stationery, Snacks & Drinks, Study Gear, Bottles & Flasks, Room Essentials |
| 4 | `CategoryCard` with `category: Category` + `onPress` | `src/components/CategoryCard.tsx`: `Image`, name, accessible `Pressable` (`accessibilityRole="button"`, label "Browse …") |
| 5 | `categories.map` with stable keys, grid with `flexWrap` | `key={category.id}`, cards `width: '48%'` in a `flexDirection: 'row', flexWrap: 'wrap'` container (2 columns) |
| 6 | Tap shows Alert with the category name | `handleCategoryPress(category)` → alert titled with that category's name |

<p>
<img src="docs/screenshots/a2/02-search-preview-and-clear-button.png" width="200" alt="preview and clear">
<img src="docs/screenshots/a2/05-category-grid.png" width="200" alt="category grid">
<img src="docs/screenshots/a2/06-alert-stationery.png" width="200" alt="alert stationery">
<img src="docs/screenshots/a2/07-alert-bottles.png" width="200" alt="alert bottles">
</p>

**Test scenarios:** typing shows the preview and ✕ button ✅ · ✕ clears the input and hides both ✅ · whitespace only shows no preview ([shot](docs/screenshots/a2/04-whitespace-only-no-preview.png)) ✅ · each card's alert names the tapped card (Stationery, Bottles & Flasks, Room Essentials) ✅ · the A1 layout is intact ✅
More: [all A2 screenshots](docs/screenshots/a2)

---

## Assignment 3 — Category Navigation

**Concepts:** root Stack + tabs, Expo Router, useRouter/push, `[id]`, useLocalSearchParams, find, optional chaining, nullish fallback · 🎬 **Demo:** [`docs/videos/a3-demo.webm`](docs/videos/a3-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | Root `_layout.tsx` = Stack, `(tabs)/_layout.tsx` = native tabs, Home/Explore kept | Root `<Stack>` with `(tabs)` (header hidden) and `category/[id]`. Tabs use `NativeTabs` on device and a bottom bar on web |
| 2 | Single `src/app/category/[id].tsx` | One dynamic file serves every category |
| 3 | `router.push({ pathname: '/category/[id]', params: { id } })` | In Home's `handleCategoryPress` (replaces the A2 alert) |
| 4 | Typed `useLocalSearchParams` + `categories.find` | `useLocalSearchParams<{ id: string }>()` → `categories.find((item) => item.id === id)` |
| 5 | Name + "products coming next" placeholder, title `category?.name ?? 'Category'` | `<Stack.Screen options={{ title: category?.name ?? 'Category' }} />` |
| 6 | `/category/999` → "Category not found", no crash, Back works | Not-found view with a **Back to Home** button (`router.back()`, or `replace('/')` after a deep link) |

<p>
<img src="docs/screenshots/a3/03-category-1.png" width="200" alt="category 1">
<img src="docs/screenshots/a3/04-category-2.png" width="200" alt="category 2">
<img src="docs/screenshots/a3/09-invalid-category-999.png" width="200" alt="invalid 999">
<img src="docs/screenshots/a3/11-tabs-explore.png" width="200" alt="tabs">
</p>

**Test scenarios:** all 5 categories open with the correct title and ID ([1](docs/screenshots/a3/03-category-1.png) · [2](docs/screenshots/a3/04-category-2.png) · [3](docs/screenshots/a3/05-category-3.png) · [4](docs/screenshots/a3/06-category-4.png) · [5](docs/screenshots/a3/07-category-5.png)) ✅ · header Back returns to Home ✅ · `/category/999` shows "Category not found" ✅ · tabs only on tab screens, detail opens in the root Stack ✅ · A1/A2 search still works ✅

---

## Assignment 4 — Product Data and Reusable Cards

**Concepts:** Product type, typed array, `categoryId` relationship, find/filter, Image, Pressable, typed `onAdd` · 🎬 **Demo:** [`docs/videos/a4-demo.webm`](docs/videos/a4-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | `Product` type `{id, categoryId, name, price:number, quantity, image}` | `src/data/products.ts` (A4 version: see [snapshot](../milestone-snapshots/assignment-4/src/data/products.ts)) |
| 2 | ≥8 products, ≥2 in each of ≥4 categories, valid `categoryId`s | **15 products**: Stationery 4, Snacks 3, Study Gear 3, Bottles 2, Room Essentials 3 |
| 3 | `ProductCard` with `product: Product` and `onAdd: (product: Product) => void` | `src/components/ProductCard.tsx` |
| 4 | Name (≤2 lines), image, quantity, ₹ price, ADD | `numberOfLines={2}`. Price stored as a number and shown as `₹{product.price}` |
| 5 | `products.filter(p => p.categoryId === id)` + ScrollView + map | Filtered list rendered with `.map` and `key={product.id}` |
| 6 | ADD → product-specific alert, no cart | "Cart coming soon: *Neon Highlighters* can't be added yet…". No cart state |
| 7 | Unknown category still handled | Same not-found view as A3 |

<p>
<img src="docs/screenshots/a4/01-stationery-products.png" width="200" alt="stationery products">
<img src="docs/screenshots/a4/03-add-alert-highlighters.png" width="200" alt="add alert">
<img src="docs/screenshots/a4/04-snacks-products.png" width="200" alt="snacks products">
<img src="docs/screenshots/a4/07-room-essentials-products.png" width="200" alt="room essentials">
</p>

**Test scenarios:** each category shows only its own products (4 / 3 / 2 / 3 items) ✅ · no product appears in the wrong category ✅ · ADD alerts name the right product (Neon Highlighters, Cold Coffee Can) ✅ · cards come from one reusable component ✅ · unknown category still handled ✅

---

## Assignment 5 — Complete CampusStore Browsing Experience

**Concepts:** FlatList, renderItem, keyExtractor, numColumns, ListHeaderComponent, ListEmptyComponent, safe-area edges · 🎬 **Demo:** [`docs/videos/a5-demo.webm`](docs/videos/a5-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | FlatList with `data`, `renderItem={({item}) => …}`, `keyExtractor`, `numColumns={2}` | `keyExtractor={(item) => item.id}` |
| 2 | `columnWrapperStyle` + title/count in `ListHeaderComponent` | Header shows the category image, name and "N items on the shelf" |
| 3 | `ListEmptyComponent` for a valid empty category | Verified with a **temporary** empty test category "Exam Kits (test)", removed afterwards (as the brief allows) |
| 4 | Unknown category → a *different* "Category not found" view | Not-found (🔍, red title, Back to Home) vs. empty (📦, dashed card) |
| 5 | ADD still only alerts | ✅ |
| 6 | Back, tabs, search preview, categories keep working | Shown in the video |
| 7 | README with flow, tree, models, tests, screenshots | This document |

<p>
<img src="docs/screenshots/a5/03-flatlist-stationery-2-columns.png" width="200" alt="flatlist 2 columns">
<img src="docs/screenshots/a5/05-flatlist-snacks-odd-count.png" width="200" alt="odd count">
<img src="docs/screenshots/a5/08-valid-empty-category.png" width="200" alt="valid empty">
<img src="docs/screenshots/a5/09-invalid-category-not-found.png" width="200" alt="invalid">
</p>

**Test scenarios:** two cards per row, readable on a phone ✅ · valid empty category and invalid ID look different ✅ · ADD alert ✅ · A1–A4 features still work after the refactor ✅

---

# Week 3 — `2.md` (Supabase backend & live catalogue)

## Assignment 6 — Build the CampusStore Database

**Concepts:** BaaS, PostgreSQL, schema, identity, primary/foreign keys, constraints, RLS · 🎬 **Demo:** [`docs/videos/a6-demo.webm`](docs/videos/a6-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | Own Supabase project; inspect Table Editor, SQL Editor, Data API | Local Supabase stack. Studio screenshots of Tables, Schema Visualizer, Policies and the Data API page |
| 2 | Data API on, explicit exposure, RLS | `supabase/config.jsonc`: `"auto_expose_new_tables": false` → tables need explicit GRANTs. Schema revokes client privileges at this stage |
| 3 | `public.category`: identity PK, unique non-null name, non-null image, `created_at` default | See [`database/schema.sql`](database/schema.sql) |
| 4 | `public.products`: identity id, name, image, quantity, price, required `category_id` FK | ✅ plus optional `stock` (default 0, `CHECK >= 0`) and `is_available` (default true) |
| 5 | Numeric non-negative price; FK blocks deleting a referenced category | `numeric(10,2) CHECK (price >= 0)`, `ON DELETE RESTRICT` |
| 6 | RLS on both tables, no broad write policies | `enable row level security` on both, **no policies at all** at A6 |
| 7 | Reproducible SQL in `database/`, relationship documented | `schema.sql` uses `if not exists`. Relationship: see [schema diagram](#database-schema-one-to-many) |

**Controlled constraint tests:** [`database/tests/a6-constraint-tests.sql`](database/tests/a6-constraint-tests.sql) → output [`a6-constraint-tests.txt`](database/evidence/a6-constraint-tests.txt)

| Test | Result |
|---|---|
| New category gets a generated ID (in a rolled-back transaction) | `INSERT 0 1` → id returned ✅ |
| `name = null` | ❌ `violates not-null constraint` ✅ |
| Forcing `id = 42` into an identity column | ❌ `cannot insert a non-DEFAULT value into column "id"` ✅ |
| Product with `category_id = 999999` | ❌ `violates foreign key constraint "products_category_id_fkey"` ✅ |
| Product with `price = -5` | ❌ `violates check constraint "products_price_check"` ✅ |
| Delete a category that still has a product | ❌ `update or delete … violates foreign key constraint` ✅ |
| Tables empty afterwards | `0 | 0` ✅ |
| Public API before any grant | `401 permission denied for table category` ([evidence](database/evidence/a6-api-before-grants.txt)) ✅ |

<p>
<img src="docs/screenshots/a6/03-schema-visualizer-relationship.png" width="420" alt="schema visualizer">
<img src="docs/screenshots/a6/04-rls-enabled-api-disabled.png" width="420" alt="RLS enabled">
<img src="docs/screenshots/a6/07-evidence-constraint-errors.png" width="420" alt="constraint errors">
<img src="docs/screenshots/a6/02-products-columns.png" width="420" alt="products columns">
</p>

The A5 app was unchanged and still used local arrays at this milestone.

---

## Assignment 7 — Seed and Query a Real Campus Catalogue

**Concepts:** INSERT, SELECT, WHERE, ORDER BY, ILIKE, JOIN, COUNT, GROUP BY, UPDATE · 🎬 **Demo:** [`docs/videos/a7-demo.webm`](docs/videos/a7-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | ≥5 original categories | **6**: Stationery, Snacks & Drinks, Study Gear, Bottles & Flasks, Room Essentials, Exam Kits (deliberately empty) |
| 2 | ≥15 products, ≥2 per populated category, one odd count | **15**: 4 / **3** / **3** / 2 / **3** / 0 |
| 3 | Real generated IDs, no sequential assumption | `seed.sql` joins on `category.name`. The A6 tests had already used up IDs 1–4, so the seeded categories got **5–10**, and the Table Editor row got product id **32** |
| 4 | Numeric prices, meaningful pack sizes, HTTPS images | `numeric(10,2)`, e.g. "Pack of 4 · 280 g". Images are real HTTPS photos from **Wikimedia Commons** (free licences, credited in [`docs/IMAGE_CREDITS.md`](docs/IMAGE_CREDITS.md)) |
| 5 | Seed SQL in `database/`, one Table Editor insert + batch insert, no duplicates | 14 rows by batch SQL, "Cotton Bath Towel" **inserted by hand in the Table Editor** (screenshots 04–06). `ON CONFLICT DO NOTHING` + unique keys: a second run inserts `0` rows ([evidence](database/evidence/a7-seed-run.txt)) |
| 6 | Separate query exercise file | [`database/queries.sql`](database/queries.sql) → results in [`a7-queries.txt`](database/evidence/a7-queries.txt) |
| 7 | Documented results, no destructive bulk updates | Only one targeted `UPDATE … WHERE name = … AND category_id = …` → `UPDATE 1` |

**Query results (from [`a7-queries.txt`](database/evidence/a7-queries.txt))**

| Query | Result |
|---|---|
| Q1 all categories / all products | 6 rows / 15 rows |
| Q2 products in "Stationery" (resolved by name) | 4 rows |
| Q3 `name ILIKE '%COFFEE%'` | Cold Coffee Can, Insulated Coffee Flask |
| Q4a price < ₹100, ascending | Chikki ₹30 → Cold Coffee ₹45 → Noodles ₹56 → Notebook ₹85 → Highlighters ₹99 |
| Q4b all by price ascending | ₹30 … ₹1150 (calculator) |
| Q5 products JOIN category names | 15 rows with category names |
| Q6 count per category (LEFT JOIN) | Stationery 4, Snacks & Drinks 3, Study Gear 3, Bottles & Flasks 2, Room Essentials 3, **Exam Kits 0** |
| Q7 targeted image update | Steel Water Bottle image → `…/Stainless_Steel_Water_Bottle.jpg`, `UPDATE 1`, verified. Exactly 1 row uses the new image |
| Integrity | 0 orphan products |

<p>
<img src="docs/screenshots/a7/04-table-editor-manual-insert-form.png" width="420" alt="manual insert form">
<img src="docs/screenshots/a7/06-table-editor-after-manual-insert.png" width="420" alt="after manual insert">
<img src="docs/screenshots/a7/14-query-Q6.png" width="420" alt="Q6 count">
<img src="docs/screenshots/a7/15-query-Q7.png" width="420" alt="Q7 update">
</p>

More: [all A7 screenshots](docs/screenshots/a7) (one per query). The app was unchanged at this milestone.

---

## Assignment 8 — Secure and Test the CampusStore Data API

**Concepts:** project URL, publishable key, anon/authenticated roles, exposure, grants, RLS, Postman · 🎬 **Demo:** [`docs/videos/a8-demo.webm`](docs/videos/a8-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | Locate URL + publishable key; explain why the DB password / secret key stay out of the client | [Screenshot 01](docs/screenshots/a8/01-project-url-and-publishable-key-redacted.png) (key redacted). Explanation in [Security model](#security-model) and below |
| 2 | Expose only what is needed | `public` schema only. Explicit grants on exactly two tables |
| 3 | `anon` + `authenticated`: SELECT, no INSERT/UPDATE/DELETE | [`database/permissions.sql`](database/permissions.sql). Verified with `information_schema.role_table_grants` and `has_table_privilege` |
| 4 | RLS on, SELECT policies (only available products) | "Public can read categories" `using (true)`. "Public can read available products" `using (is_available = true)` |
| 5 | Save policy SQL, verify, inspect instead of duplicating | Policies created inside `if not exists (select … from pg_policies …)`. Second run creates nothing ([evidence](database/evidence/a8-permissions-run.txt), [verification](database/evidence/a8-verify-permissions.txt)) |
| 6 | Postman with publishable key in `apikey`: GET categories, products, by category ID, filtered/sorted by price | [`postman/CampusStore.postman_collection.json`](postman/CampusStore.postman_collection.json): **21/21 assertions pass** ([run](database/evidence/a8-postman-newman-run.txt)) |
| 7 | No-op PATCH with guest key denied, value unchanged; `is_available` demo | PATCH → **401 `42501 permission denied for table products`**, follow-up GET shows price unchanged (₹349). A POST is also denied. Hiding "Cold Coffee Can" → 0 rows, restoring → 1 row |
| 8 | Redacted evidence + explanation | [`a8-request-response.txt`](database/evidence/a8-request-response.txt): full JSON bodies with `apikey: <redacted>` |

**Exposure vs. privileges vs. policies.** *Exposure* decides whether a table can be reached through the Data API at all. *Privileges* (GRANT) decide which operations a role may run: our client roles may only `SELECT`. *Policies* (RLS) then filter which rows that operation sees: every category, but only products with `is_available = true`. A write fails at the privilege layer before RLS is even checked. Even if a write grant were added by mistake, RLS has no write policy, so zero rows would match.

**Why the publishable key may ship and the others may not.** The publishable key only identifies the project and maps requests to the `anon` role, which is read-only. The database password and the secret/service-role key bypass grants and RLS, so anyone who pulled them out of an app bundle could change prices or delete the catalogue.

> Studio's Policies page still shows an "API DISABLED" badge for both tables, because we granted only `SELECT` rather than Studio's default full set of privileges. Studio labels this "custom Data API permissions". The successful GET requests prove the tables are readable through the API.

<p>
<img src="docs/screenshots/a8/02-rls-policies-select-only.png" width="420" alt="policies">
<img src="docs/screenshots/a8/05-verify-grants-select-only.png" width="420" alt="grants">
<img src="docs/screenshots/a8/07-postman-denied-writes.png" width="420" alt="denied writes">
<img src="docs/screenshots/a8/12-request-response-denied-patch.png" width="420" alt="denied patch body">
</p>

No mobile SDK integration was added at this milestone.

---

## Assignment 9 — Connect Expo and Load Live Categories

**Concepts:** SDK installation, `.env`, `EXPO_PUBLIC_*`, `createClient`, useEffect, loading/error/empty states, ID normalization · 🎬 **Demo:** [`docs/videos/a9-demo.webm`](docs/videos/a9-demo.webm) · [`a9-missing-config-demo.webm`](docs/videos/a9-missing-config-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | `@supabase/supabase-js`, root `utils/supabase.ts`, `EXPO_PUBLIC_SUPABASE_URL/KEY`, publishable key | Installed with `npx expo install`. Client created only when both variables exist |
| 2 | `.env.example` blank, `.env` ignored, readable error when config is missing | `.gitignore` contains `.env`. A missing config shows "Supabase is not configured. Copy .env.example to .env…" ([shot](docs/screenshots/a9/12-missing-config-readable-error.png)) |
| 3 | `Category` → `src/types/category.ts`, numeric IDs → strings | `id: String(row.id)` |
| 4 | useState + useEffect, explicit columns, data + errors, stale-update guard | `.select('id, name, image').order('id')`. `let isActive = true` … cleanup sets it to `false` |
| 5 | Loading, request-error and empty states, reusable `CategoryCard`, no silent fallback | Spinner, error card with **Try again**, "No categories yet". No local fallback |
| 6 | Search preview, clear, tabs, navigation kept | Shown in the video |
| 7 | Intermediate checkpoint: CategoryScreen may keep local products, IDs aligned | **Documented limitation:** at A9 the detail screen still read `src/data/categories.ts` / `products.ts`, with IDs changed to the real database IDs (5–10). See [snapshot](../milestone-snapshots/assignment-9/src/data/categories.ts). Removed in A10 |

| Scenario | How it was produced | Screenshot |
|---|---|---|
| Live categories | Supabase response | [02](docs/screenshots/a9/02-live-categories-from-supabase.png) |
| Loading | Request delayed ~2.5 s in the browser so the spinner is visible | [01](docs/screenshots/a9/01-loading-state.png) |
| DB edit shows after remount | `update category set name = 'Snacks & Chai' …` → reload Home (then reverted) | [06](docs/screenshots/a9/06-db-edit-visible-after-remount.png) |
| Request failure + retry | Network request aborted ("Failed to fetch") → **Try again** | [07](docs/screenshots/a9/07-request-error-state.png) · [08](docs/screenshots/a9/08-try-again-recovers.png) |
| Empty catalogue | **Controlled empty response:** read policy temporarily `using (false)`, then restored to `using (true)` | [09](docs/screenshots/a9/09-empty-catalogue-state.png) · [10](docs/screenshots/a9/10-policy-restored-categories-back.png) |
| Missing config | Expo started without `.env` | [12](docs/screenshots/a9/12-missing-config-readable-error.png) |

<p>
<img src="docs/screenshots/a9/01-loading-state.png" width="200" alt="loading">
<img src="docs/screenshots/a9/06-db-edit-visible-after-remount.png" width="200" alt="db edit">
<img src="docs/screenshots/a9/07-request-error-state.png" width="200" alt="error">
<img src="docs/screenshots/a9/09-empty-catalogue-state.png" width="200" alt="empty">
</p>

---

## Assignment 10 — Complete the Live Product Catalogue

**Concepts:** dynamic params, server-side `eq`, `maybeSingle`, `Promise.all`, effect dependencies, ID normalization, FlatList · 🎬 **Demo:** [`docs/videos/a10-demo.webm`](docs/videos/a10-demo.webm)

| # | Requirement | How it is met |
|---|---|---|
| 1 | `Product` → `src/types/product.ts` with `category_id`, numeric price | `categoryId` replaced by `category_id` everywhere |
| 2 | Read route id, `maybeSingle` for category, `eq('category_id')` for products, `Promise.all` | Both queries run in parallel in `src/app/category/[id].tsx` |
| 3 | Refetch on id change, reset stale data, distinguish loading / failure / not found / empty, stale-response guard | Effect deps `[id, isValidId, reloadCount]`. Each result is tagged with the id it was fetched for, and a result for a different id is never rendered (it shows "loading" instead). `isActive` guard |
| 4 | IDs → strings, price → `Number()`, real DB images, reusable `ProductCard` | ✅ e.g. the steel-bottle photo changed by A7's Q7 `UPDATE` is what the app shows |
| 5 | 2-column FlatList, stable keys, title, real count, empty component, odd-count fix with a layout-only cell | Odd counts get one `{ id: '__spacer', spacer: true }` **UI-only** cell, which is never stored and never counted. Header count uses `products.length` |
| 6 | Remove local catalogue files and runtime imports | `src/data/` deleted. `grep` finds no `@/data` imports |
| 7 | ADD stays a placeholder alert | ✅ |
| 8 | Category switching, Back, DB update reflected, image limitations | Price change + a new product appear on reopen ([evidence](database/evidence/a10-live-update-test.txt)), then reverted |
| 9 | README: architecture, schema, setup, env, security, tests, screenshots | This document |

| Acceptance case | Result | Screenshot |
|---|---|---|
| Each populated category shows only its own products | ✅ | [03](docs/screenshots/a10/03-stationery-live-products.png) · [06](docs/screenshots/a10/06-switch-category-bottles-db-image.png) · [07](docs/screenshots/a10/07-room-essentials-incl-table-editor-row.png) |
| Newly inserted product visible after reopening (no source edit) | ✅ "Masala Chai Premix", Cold Coffee ₹45 → ₹50 | [13](docs/screenshots/a10/13-db-price-update-and-new-product-visible.png) |
| Loading and request error distinct from empty / invalid | ✅ | [02](docs/screenshots/a10/02-products-loading-state.png) · [11](docs/screenshots/a10/11-request-error-state.png) |
| Valid empty category → clear empty message | ✅ "Exam Kits" (0 products) | [08](docs/screenshots/a10/08-valid-empty-category.png) |
| Unknown numeric ID → Category not found | ✅ `/category/999999`, and `/category/abc` too | [09](docs/screenshots/a10/09-unknown-numeric-id-not-found.png) · [10](docs/screenshots/a10/10-malformed-id-not-found.png) |
| Odd count keeps equal-width cards, count excludes spacer | ✅ "3 items" | [05](docs/screenshots/a10/05-odd-count-equal-width-cards.png) |
| ADD, Back, tabs, Home search preview | ✅ | [04](docs/screenshots/a10/04-add-alert-product-specific.png) · [15](docs/screenshots/a10/15-search-preview-still-works.png) · [16](docs/screenshots/a10/16-tabs-still-work.png) |
| TypeScript check + lint | ✅ `npx tsc --noEmit` and `npx expo lint`: 0 problems | — |

<p>
<img src="docs/screenshots/a10/03-stationery-live-products.png" width="200" alt="live products">
<img src="docs/screenshots/a10/05-odd-count-equal-width-cards.png" width="200" alt="odd count">
<img src="docs/screenshots/a10/13-db-price-update-and-new-product-visible.png" width="200" alt="db update">
<img src="docs/screenshots/a10/09-unknown-numeric-id-not-found.png" width="200" alt="not found">
</p>

> A1–A9 screenshots show the app **as it looked at that milestone**. A10 and the section below show the final design.

---

## Final UI: quick-commerce refresh

After A10 the app got a visual pass inspired by **quick-commerce apps** (Zepto / Blinkit style): bold header, instant-pickup promise, image-first tiles and green **ADD** buttons. The colours, copy and campus theme are CampusStore's own. No data, query or behaviour requirement changed; every A10 state (loading, error, not found, empty, odd count, live update) was re-captured in the new design. 🎬 **Demo:** [`docs/videos/final-demo.webm`](docs/videos/final-demo.webm)

| Area | What changed |
|---|---|
| Home header | Violet header with the "Pickup in 12 minutes" promise, campus location and an "Open till 10 PM" chip. The search bar **sticks** to the top while scrolling |
| Promo banners | Horizontal banners (exam kit, late-night snacks, hydration). Each one opens its category, which is looked up **by name** from the live data, never by a hard-coded id |
| Categories | 3-column tiles with real photos on pastel backgrounds |
| Category screen | **Category chips** to switch categories without going back (`router.setParams`). Header shows the live item count and a pickup pill |
| Product cards | Square photo, "READY IN 12 MIN" tag, 2-line name, pack size, ₹ price, green outlined **ADD** |
| Images | Real photos from Wikimedia Commons ([credits](docs/IMAGE_CREDITS.md)) stored in the database `image` column. `CatalogImage` shows a letter fallback if a photo fails to load, and on Android/iOS it sends a descriptive `User-Agent`, which Wikimedia's image servers require |
| Explore | "How it works" steps and store info cards |

<p>
<img src="docs/screenshots/final/01-home-hero-banners.png" width="200" alt="home">
<img src="docs/screenshots/final/02-home-category-grid.png" width="200" alt="category grid">
<img src="docs/screenshots/final/05-chip-switches-to-stationery.png" width="200" alt="category chips">
<img src="docs/screenshots/final/10-explore.png" width="200" alt="explore">
</p>

More: [all final screenshots](docs/screenshots/final).

---

## Known limitations

- **Remote images:** photos load from `upload.wikimedia.org`. With no network, cards show a letter fallback ("Image unavailable") instead of a broken image. The data model and rendering are unaffected.
- **Local Supabase URL:** `http://127.0.0.1:54321` only works on the same computer. Phones need the LAN IP or a hosted project (see [Setup](#setup--run)).
- **Evidence captured on web:** see [How the screenshots and videos were captured](#how-the-screenshots-and-videos-were-captured). On Android/iOS the same code renders native tabs and native alerts.
- **Identity gaps:** IDs are not consecutive (categories 5–10, a product with id 32). Failed inserts, rolled-back tests and `ON CONFLICT` re-runs all consume sequence values. That's expected, and it's why nothing in the app or SQL hard-codes IDs.

## Milestone snapshots and tags

The brief asks for tags `assignment-1` … `assignment-10`. The source of each milestone is kept in [`../milestone-snapshots/assignment-N/`](../milestone-snapshots), without `node_modules`, media or `.env`. `assignment-10` is the final code, including the UI refresh. Screenshots and videos for every milestone are already in `docs/`.

To tag the current final state: `git tag assignment-10 && git push origin assignment-10`. To build the full A1→A10 history instead, copy each snapshot over the project in order, and commit and tag after each copy.
