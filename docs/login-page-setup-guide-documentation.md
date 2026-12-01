# Build a Login Page in Next.js 16 — From shadcn/ui Default to a Working Better Auth Form

> A beginner's, line-by-line teardown of how the stock shadcn/ui login form becomes a real login page with email + password, Google, GitHub, loading states, error handling, and redirects.

This is not a "copy this and move on" tutorial. Every snippet answers three questions:

1. **What** does this line do?
2. **Why** is it here (what breaks if I delete it)?
3. **How** does it fit with the lines around it?

By the end you should be able to write the page again from a blank file without looking at the finished code.

---

## What you will build

A `/login` route that:

- renders a centered card with email + password fields,
- shows/hides the password,
- submits to a **server action** that calls Better Auth,
- stores the session cookie and redirects to `/`,
- supports Google and GitHub OAuth with per-provider loading text,
- shows inline errors instead of `alert()`,
- links to `/signup` and (soon) `/forgot-password`.

The final page is the one in this repo:

- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/_components/login-form.tsx`
- `src/lib/actions/auth-actions.ts`
- `src/lib/auth.ts`

---

## Before you start

### Stack used in this project

| Piece | Version / package | Why it matters here |
| --- | --- | --- |
| Framework | `next@16.4.6` (App Router) | Routes are folders, `page.tsx` is a route |
| UI runtime | `react@19.3.0` | Hooks, `"use client"` |
| Components | shadcn/ui (v4, Base UI primitives) | Files live in `src/components/ui`, you own them |
| Styling | Tailwind CSS v4 | Utility classes such as `flex`, `p-6` |
| Auth | `better-auth@1.7.28` | `auth.api.signInEmail`, session cookies |
| DB | `mongodb@7.9.1` | Better Auth stores users/sessions here |
| Toasts | `react-hot-toast` | Success notification |
| Icons | `react-icons` | Eye, Google, GitHub icons |
| Lint/format | Biome | `npm run lint` |

### If you are recreating the project from scratch

```bash
npx create-next-app@latest client
cd client
npx shadcn@latest init
npx shadcn@latest add button card input label field separator
npm install better-auth mongodb react-hot-toast react-icons
```

Add to `.env` (already present in this repo):

```env
BETTER_AUTH_URL=http://localhost:3000
```

### How to read each step

Every step has the same shape:

- **Goal** — the one thing you are about to achieve.
- **Why** — the reason a developer would write this.
- **Code** — the exact snippet (and the "before" version when it changed).
- **How it works** — what the runtime actually does.
- **Try it** — a 30-second experiment so the idea sticks.

---

## Table of contents

- Part 0 — Before writing a line (Steps 1–4)
- Part 1 — The page shell (Steps 5–11)
- Part 2 — shadcn baseline anatomy (Steps 12–19)
- Part 3 — Making it *your* component (Steps 20–26)
- Part 4 — State and the controlled form (Steps 27–33)
- Part 5 — Input hygiene (Steps 34–38)
- Part 6 — Wiring the server action (Steps 39–44)
- Part 7 — The submit flow (Steps 45–50)
- Part 8 — Social login (Steps 51–56)
- Part 9 — Links to signup and forgot-password (Steps 57–59)
- Part 10 — Verify, debug, and continue (Steps 60–65)
- Appendix A — Final annotated code
- Appendix B — The server actions used by this page
- Appendix C — Glossary
- Appendix D — shadcn default vs. this project (diff map)

---

# Part 0 — Before writing a line

## Step 1 — Understand what a login page actually does

**Goal:** Separate UI from authentication so the code stops feeling magical.

**Why:** A login page is only the *front door*. The real work is a four-part conversation:

1. **Collect** — the form gathers an email and a password.
2. **Verify** — the server compares the password hash with what is stored.
3. **Create a session** — the server sets an HTTP-only cookie with a session token.
4. **Redirect** — the browser navigates to the app, now authenticated.

**How it works:** React runs in the browser and only knows about inputs and state. Better Auth runs on the server and owns the database and cookies. The **server action** is the bridge: the browser calls a TypeScript function, but that function actually executes on the server.

**Try it:** Say out loud which of the four steps happens in `login-form.tsx` (only #1) and which happens in `auth-actions.ts` (#2 and #3).

---

## Step 2 — Map the folders before writing code

**Goal:** Know where each file belongs.

**Why:** In the App Router, **folders define URLs**. A file in the wrong folder creates the wrong route or no route at all.

**Code:** The relevant tree:

```text
src/
├─ app/
│  ├─ (auth)/
│  │  ├─ _components/
│  │  │  └─ login-form.tsx      ← UI logic (client component)
│  │  ├─ login/
│  │  │  └─ page.tsx            ← /login route (server component)
│  │  └─ signup/
│  │     └─ page.tsx            ← /signup route
│  └─ layout.tsx                ← wraps every route
├─ components/
│  └─ ui/                       ← shadcn primitives (button, card, field…)
└─ lib/
   ├─ auth.ts                   ← Better Auth server configuration
   └─ actions/
      └─ auth-actions.ts        ← server actions ("use server")
```

**How it works:** `app/(auth)/login/page.tsx` becomes `/login`. The `(auth)` folder name never appears in the URL; it only groups related files.

**Try it:** Open `http://localhost:3000/login` and `http://localhost:3000/(auth)/login`. Notice the second one 404s — parentheses are invisible to the router.

---

## Step 3 — Why `(auth)` is wrapped in parentheses

**Goal:** Understand **route groups**.

**Why:** You want signup, login, and forgot-password to share a layout later (same background, same centered card), without adding `/auth` to every URL.

**Code:**

```text
src/app/(auth)/login/page.tsx   → /login
src/app/(auth)/signup/page.tsx  → /signup
```

**How it works:** A folder whose name is inside `(...)` is a **route group**. It is skipped when Next builds the URL. If you add `src/app/(auth)/layout.tsx`, that layout applies to every route inside the group only.

**Try it:** Rename `(auth)` to `auth` in your head: the route would become `/auth/login`. That is the whole difference.

---

## Step 4 — Why `_components` starts with an underscore

**Goal:** Keep form components out of the router.

**Why:** If you put `login-form.tsx` directly in `src/app/(auth)/`, it is just a file, not a route — but colocating a **folder** named `components` can accidentally create routes if someone adds a `page.tsx` later. The `_` prefix is a Next.js convention: **private folder, never routed**.

**Code:**

```text
src/app/(auth)/_components/login-form.tsx   ✅ private
src/app/(auth)/components/login-form.tsx    ⚠️ still works, but not private
```

**How it works:** Next ignores folders starting with `_` when scanning for routes. You can still import from them normally.

**Try it:** Add `src/app/(auth)/_components/page.tsx`. Visit `/_components` — it 404s.

---

# Part 1 — The page shell (`login/page.tsx`)

## Step 5 — `page.tsx` is a route, and its default export is mandatory

**Goal:** Create the `/login` URL.

**Why:** Next looks for a file named exactly `page.tsx` (or `.jsx`, `.js`, `.ts`) inside a route folder. No default export means no page.

**Code:**

```tsx
export default function Page() {
  return <div>Login</div>
}
```

**How it works:** The file name (`page`) marks a public route. The exported component is what React renders. Named exports are allowed but ignored by the router.

**Try it:** Change `export default` to `export function Page`. Next throws: *"The default export is not a React Component in page"*.

---

## Step 6 — Pages are Server Components by default

**Goal:** Understand why the page file has no `"use client"`.

**Why:** Server Components run on the server, send only HTML, and ship **zero JavaScript** to the browser. A wrapper with `<div>`s does not need interactivity, so keeping it on the server makes the page lighter.

**Code:**

```tsx
// src/app/(auth)/login/page.tsx
import { LoginForm } from "../_components/login-form";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  )
}
```

**How it works:** In the App Router, **every component is a Server Component unless it (or an ancestor) says `"use client"`**. So `Page` runs on the server and renders `LoginForm`, which *is* a client component. Server can render client, never the reverse.

**Try it:** Add `console.log("server")` inside `Page` and `console.log("client")` inside `LoginForm`. Look at your terminal vs. the browser console.

---

## Step 7 — Why there is no `"use client"` on the page

**Goal:** Avoid the most common beginner mistake: marking everything client-side.

**Why:** If you put `"use client"` on `page.tsx`, every import below it becomes client code, the page loses server rendering, and you can no longer `await` server APIs there. The page only lays out a box — that does not need a browser.

**How it works:** `"use client"` is a **module boundary**, not a per-file tag. Once crossed, the whole import subtree below is client. Put it as **low** in the tree as possible — here, only on `login-form.tsx`.

**Try it:** Move `"use client"` from `login-form.tsx` to `page.tsx`. It still works, but now the page ships JavaScript it does not need.

---

## Step 8 — `min-h-svh` instead of `min-h-screen`

**Goal:** Make the login card fill the visible screen.

**Why:** On mobile, `100vh` includes the area behind the browser's address bar, so the card can be cut off. `svh` means **small viewport height** — the height when browser chrome is visible. It is the safe choice for centered layouts.

**Code:**

```tsx
<div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
```

**How it works:** `min-h-svh` = `min-height: 100svh`. The container grows with content but is at least one visible screen tall.

**Try it:** On a phone (or DevTools device mode), compare `min-h-screen` and `min-h-svh`. The `screen` version scrolls a few pixels for no reason.

---

## Step 9 — Centering with `flex items-center justify-center`

**Goal:** Put the card in the middle of the page.

**Why:** Flexbox centering is the shortest reliable way: one axis for horizontal, one for vertical.

**Code:**

```tsx
className="flex min-h-svh w-full items-center justify-center"
```

**How it works:**

- `flex` turns the container into a flex row.
- `items-center` centers children on the **cross axis** (vertically here).
- `justify-center` centers on the **main axis** (horizontally here).
- `min-h-svh` gives the container the height it needs to center within.

**Try it:** Remove `items-center`; the card jumps to the top. Remove `justify-center`; it jumps to the left.

---

## Step 10 — `w-full max-w-sm` on the inner wrapper

**Goal:** Keep the form readable and stop it from stretching.

**Why:** Without a max width, `w-full` makes the card as wide as a desktop monitor. `max-w-sm` caps it at about **24rem / 384px**, which is a comfortable form width.

**Code:**

```tsx
<div className="w-full max-w-sm">
  <LoginForm />
</div>
```

**How it works:** `w-full` says "try to fill the parent". `max-w-sm` says "but never exceed 384px". On a phone you get full width; on desktop you get a tidy column.

**Try it:** Change `max-w-sm` to `max-w-md` (28rem) and `max-w-xs` (20rem) to feel the difference.

---

## Step 11 — Responsive padding `p-6 md:p-10`

**Goal:** Give the card breathing room on every screen.

**Why:** `p-6` (1.5rem) is enough on a phone. `md:p-10` (2.5rem) kicks in at ≥768px, where there is space to spare. Writing mobile-first means the base class is the phone version.

**Code:**

```tsx
className="... p-6 md:p-10"
```

**How it works:** In Tailwind, unprefixed utilities apply everywhere; `md:` applies from 768px up. So: phone gets `1.5rem`, desktop gets `2.5rem`.

**Try it:** Resize the window slowly and watch the padding change at the `md` breakpoint.

---

# Part 2 — shadcn baseline anatomy (the code you pasted)

## Step 12 — What shadcn/ui actually is

**Goal:** Stop thinking of shadcn as a component library.

**Why:** `npx shadcn@latest add card` **copies source files** into `src/components/ui/`. There is no runtime package to upgrade and no hidden `<Card>` import. You own the code and can edit it.

**Code:** After adding components, you have real files:

```text
src/components/ui/button.tsx
src/components/ui/card.tsx
src/components/ui/field.tsx
src/components/ui/input.tsx
src/components/ui/label.tsx
src/components/ui/separator.tsx
```

**How it works:** The components are built on **Base UI** primitives (`@base-ui/react/...`) plus Tailwind classes and `class-variance-authority` for variants. Because they are local, `npm run lint` and `tsc` check them like your own code.

**Try it:** Open `src/components/ui/button.tsx`. Notice `buttonVariants` — that is where `variant="outline"` comes from.

---

## Step 13 — The Card family

**Goal:** Understand the four card components used in the form.

**Why:** They give you a bordered, padded surface without writing a single style.

**Code:**

```tsx
<Card>
  <CardHeader>
    <CardTitle>Login to your account</CardTitle>
    <CardDescription>Enter your email below to login to your account</CardDescription>
  </CardHeader>
  <CardContent>...</CardContent>
</Card>
```

**How it works:**

- `Card` — the outer surface: rounded corners, ring/border, background, padding variable.
- `CardHeader` — grid container for title + description.
- `CardTitle` / `CardDescription` — typography roles, not just visual styling (they keep spacing consistent).
- `CardContent` — the body area.

**Try it:** Delete `CardContent` and put the form straight in `Card`. Compare the padding.

---

## Step 14 — `FieldGroup`, `Field`, `FieldLabel`

**Goal:** Lay out each label/input pair consistently.

**Why:** A form is a vertical stack of groups. Doing it by hand means repeating `flex flex-col gap-*` everywhere. `FieldGroup` is the stack; `Field` is one row; `FieldLabel` is the accessible label.

**Code:**

```tsx
<FieldGroup>
  <Field>
    <FieldLabel htmlFor="email">Email</FieldLabel>
    <Input id="email" />
  </Field>
</FieldGroup>
```

**How it works:**

- `FieldGroup` — `flex flex-col gap-5`, the outer stack.
- `Field` — `role="group"`, `flex w-full gap-2`, one logical control.
- `FieldLabel` — renders the shadcn `Label`, so it is a real `<label>`.

**Try it:** Inspect the DOM. You will see `<div data-slot="field" role="group">` — the `data-slot` attributes are how shadcn styles variants.

---

## Step 15 — `htmlFor` + `id`: the invisible accessibility contract

**Goal:** Make the label actually label the input.

**Why:** Without a shared id, clicking "Email" does nothing and screen readers announce an unlabeled text box. This is the cheapest accessibility win in any form.

**Code:**

```tsx
<FieldLabel htmlFor="email">Email</FieldLabel>
<Input id="email" name="email" type="email" />
```

**How it works:** `htmlFor` on a `<label>` must match the `id` of the control. Browsers then forward clicks and accessibility tools associate the text with the field. `name` is separate: it is what would be submitted in a normal HTML form (we use React state, but keeping `name` is good practice).

**Try it:** Click the word "Email". The input should get focus. Remove `htmlFor` and try again.

---

## Step 16 — Input types and attributes

**Goal:** Use the browser's built-in behaviors for free.

**Why:** `type="email"` gives a mobile keyboard with `@`; `type="password"` masks characters; `required` blocks empty submits; `placeholder` hints format. None of this replaces server validation, but it improves the experience.

**Code:**

```tsx
<Input
  id="email"
  name="email"
  type="email"
  placeholder="m@example.com"
  required
/>
```

**How it works:** These are plain HTML attributes passed through `Input` via `...props`. `Input` renders a Base UI input and forwards everything.

**Try it:** Remove `type="email"`, type an invalid address, and submit — the browser no longer complains.

---

## Step 17 — `type="submit"` vs `type="button"` (the #1 form trap)

**Goal:** Know which button sends the form.

**Why:** A `<button>` **inside a form defaults to `type="submit"`**. That is why the Google button in the original snippet had `type="button"` — otherwise clicking "Login with Google" would also submit the email form.

**Code:**

```tsx
{/* sends the form */}
<Button type="submit">Login</Button>

{/* does NOT send the form */}
<Button variant="outline" type="button" onClick={handleSocialAuth}>
  Login with Google
</Button>
```

**How it works:** The browser fires a `submit` event on the `<form>` when a submit button is clicked (or Enter is pressed). A `type="button"` is inert until you give it an `onClick`.

**Try it:** Remove `type="button"` from the Google button and click it. The email form submits too.

---

## Step 18 — `variant="outline"` for secondary actions

**Goal:** Make social login look less important than the main action.

**Why:** Visual hierarchy. The primary action (email login) is filled; alternatives are outlined.

**Code:**

```tsx
<Button>Login</Button>
<Button variant="outline">Login with Google</Button>
```

**How it works:** `Button` uses `cva` variants. `variant` selects a class set defined in `button.tsx`; `size` works the same way.

**Try it:** Try `variant="secondary"`, `"ghost"`, and `"link"`. All are defined locally.

---

## Step 19 — `FieldDescription` for the signup line

**Goal:** Add helper text under the buttons.

**Why:** It is a `<p>` with the right muted color, font size, and link styling. Using a raw `<p>` works but drifts from the design system.

**Code:**

```tsx
<FieldDescription className="text-center">
  Don&apos;t have an account? <a href="#">Sign up</a>
</FieldDescription>
```

**How it works:** `FieldDescription` styles nested `<a>` tags automatically (`[&>a]:underline`). `&apos;` is the HTML entity for `'` — React requires it in JSX text if you follow `react/no-unescaped-entities`.

**Try it:** Replace `&apos;` with `'` and run `npm run lint` to see the rule complain.

---

# Part 3 — Making it *your* component

## Step 20 — Extract `LoginForm` out of the page

**Goal:** Separate the route (layout) from the form (behavior).

**Why:** Pages should stay tiny and server-friendly. The form is reusable and testable on its own. Moving it to `_components` also keeps the route folder clean.

**Code:**

```tsx
// src/app/(auth)/_components/login-form.tsx
export function LoginForm() {
  return <div>...</div>
}
```

```tsx
// src/app/(auth)/login/page.tsx
import { LoginForm } from "../_components/login-form";
```

**How it works:** Nothing special happens at runtime — it is the same component tree, split across files. The import path `../_components/login-form` is relative: from `login/`, go up to `(auth)/`, then into `_components/`.

**Try it:** Move `login-form.tsx` to `src/components/` and update the import. Both work; colocation is a preference.

---

## Step 21 — Why the form needs `"use client"`

**Goal:** Enable state, effects, and event handlers.

**Why:** `useState`, `useRouter`, `onSubmit`, `onChange`, and `toast` only exist in the browser. Server Components cannot use them.

**Code:**

```tsx
"use client";

import { useState } from "react";
```

**How it works:** The directive must be the **first statement** in the file (comments allowed above). It marks the module and everything it imports as client-side. That is also why `login-form.tsx` can import a server action from `auth-actions.ts`: Next compiles that import into a network stub, not the server code.

**Try it:** Delete `"use client"` and watch the error: *"You're importing a component that needs useState"*.

---

## Step 22 — `React.ComponentProps<"div">` and `className` passthrough

**Goal:** Let the caller style the form container.

**Why:** The page already adds `className="w-full max-w-sm"`, but that goes on the wrapper. Making `LoginForm` accept a `className` lets the parent extend it. `ComponentProps<"div">` gives you every valid `<div>` prop (`id`, `style`, `aria-*`, `children`, `onClick`…) without listing them.

**Code:**

```tsx
export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      ...
    </div>
  )
}
```

**How it works:** Destructuring pulls `className` out; `...props` collects the rest. `cn(base, className)` merges the base classes with any override. `...props` is spread **after** `className`, so a caller could technically pass `className` again — but the explicit merge is the intended path.

**Try it:** Call `<LoginForm className="border p-4" />` and see the extra classes apply.

---

## Step 23 — `cn()`: merge classes without conflicts

**Goal:** Combine conditional and override classes safely.

**Why:** Plain string concatenation (`"p-2 " + "p-4"`) produces both classes, and the winner depends on CSS source order. `cn` = `clsx` + `tailwind-merge`, so the **last** conflicting utility wins predictably.

**Code:**

```tsx
import { cn } from "@/lib/utils"

<div className={cn("flex flex-col gap-6", className)} {...props}>
```

**How it works:** `clsx` flattens truthy values; `tailwind-merge` removes earlier classes that conflict with later ones. This project's `src/lib/utils.ts` is a one-liner re-export:

```ts
export { cn } from "cn"
```

The UI primitives import directly from the `cn` package; app code uses the `@/lib/utils` alias.

**Try it:** In a scratch component, `cn("p-2", "p-4")` returns `"p-4"`. Plain concatenation returns `"p-2 p-4"`.

---

## Step 24 — Why `...props` goes last

**Goal:** Understand spread order.

**Why:** In JSX, later attributes win. Putting `...props` last means a parent can override defaults when needed. Putting it first would make your defaults unbeatable.

**Code:**

```tsx
<div className={cn("flex flex-col gap-6", className)} {...props}>
```

**How it works:** React builds the props object left to right. If `props` contains `id="login"`, it is added after `className`, so both survive (different keys). If it contains `className`, it would overwrite the merged one — which is why the component also accepts `className` explicitly and merges it.

**Try it:** Move `{...props}` before `className` and pass a `className` prop; the override stops working.

---

## Step 25 — `FormFields` + `initialData`: one source of truth

**Goal:** Type the form data once and reset from one place.

**Why:** Two separate `useState` calls work, but a single object mirrors the form, makes resetting trivial (`setFormData(initialData)`), and keeps keys type-checked.

**Code:**

```tsx
interface FormFields {
  email: string;
  password: string;
}

const initialData: FormFields = { email: "", password: "" };
```

**How it works:** The interface defines allowed keys. `initialData` is a module-level constant, so it is not recreated on every render and can be reused for resets.

**Try it:** Add `rememberMe: boolean` to the interface and to `initialData`. TypeScript will now force you to handle it or default it.

---

## Step 26 — Why one state object instead of two

**Goal:** Choose a state shape deliberately.

**Why:** One object means **one render** per keystroke and a single place to see the whole form. Separate states are fine too, but they multiply as the form grows. The tradeoff: updating one field needs a spread of the rest.

**Code:**

```tsx
const [formData, setFormData] = useState<FormFields>(initialData);
```

**How it works:** `useState` returns the current value and a setter. React persists this between renders. Replacing the object triggers a re-render; mutating it would not.

**Try it:** Log `formData` in the component body and type. You will see a new object on each keystroke.

---

# Part 4 — State and the controlled form

## Step 27 — Controlled inputs: `value` + `onChange`

**Goal:** Make React the single source of truth for input values.

**Why:** With `value={formData.email}` but no `onChange`, the input becomes **read-only** (and React warns). Controlled inputs let you validate, transform, reset, and submit exact values.

**Code:**

```tsx
<Input
  id="email"
  value={formData.email}
  onChange={(e) => handleChange("email", e.target.value)}
/>
```

**How it works:** Every keystroke fires `onChange`, you store the new string, React re-renders, and the input displays the stored value. The DOM never leads; React does.

**Try it:** Remove `onChange`. The browser console warns *"You provided a value prop to a form field without an onChange handler"* and typing does nothing.

---

## Step 28 — One handler for every field: computed keys

**Goal:** Avoid writing `handleEmailChange` and `handlePasswordChange`.

**Why:** All fields share the same logic: set `formData[field]` to the new value. A `field` parameter plus a computed property key `[field]` handles all of them.

**Code:**

```tsx
const handleChange = (field: keyof FormFields, value: string) => {
  setFormData((prev) => ({
    ...prev,
    [field]: value
  }))

  if (error) setError("");
}
```

**How it works:** `keyof FormFields` is `"email" | "password"`, so TypeScript rejects typos. `[field]: value` is ES2015 computed property syntax: it builds `{ email: "..." }` or `{ password: "..." }` depending on the argument.

**Try it:** Call `handleChange("username", "x")` — TypeScript errors before you even run the app.

---

## Step 29 — Functional updates: `prev => ({ ...prev })`

**Goal:** Never lose the other field's value.

**Why:** If you write `setFormData({ [field]: value })`, you replace the whole object and the other field becomes `undefined`. Spreading `prev` keeps everything else. Using the function form also avoids stale state when updates are batched.

**Code:**

```tsx
setFormData((prev) => ({ ...prev, [field]: value }))
```

**How it works:** React queues the updater and calls it with the latest state. The arrow function returns a new object: copy all old keys, then overwrite the one being edited. **The parentheses around the object are required** — without them the braces are parsed as a function body.

**Try it:** Remove the spread and type in the password field after the email — the email clears.

---

## Step 30 — Clearing the error while typing

**Goal:** Stop showing an old error the moment the user fixes it.

**Why:** Leaving "Invalid email or password" on screen while the user retypes feels broken. Clearing on the first keystroke is a small, expected behavior.

**Code:**

```tsx
if (error) setError("");
```

**How it works:** The guard avoids an unnecessary state update (and re-render) on every keystroke when there is no error. After a failed submit, the next keystroke clears it.

**Try it:** Submit a wrong password, then type one character. The error disappears immediately.

---

## Step 31 — `showPassword` toggle

**Goal:** Let the user reveal what they typed.

**Why:** Password masking causes typos. A toggle is standard UX. It is also a great first example of **boolean UI state**.

**Code:**

```tsx
const [showPassword, setShowPassword] = useState(false);

<Input type={showPassword ? "text" : "password"} ... />

<button
  type="button"
  onClick={() => setShowPassword((visible) => !visible)}
  aria-label={showPassword ? "Hide password" : "Show password"}
>
  {showPassword ? <FaEyeSlash /> : <FaEye />}
</button>
```

**How it works:** The `type` attribute swaps between `password` (masked) and `text` (visible). The updater function `(visible) => !visible` always uses the latest value, which is safer than `!showPassword` if clicks happen quickly.

**Try it:** Toggle it with the keyboard. Note the `aria-label` changes, so screen readers announce the action.

---

## Step 32 — Two loading flags: `isSubmitting` and `isSocialLoading`

**Goal:** Show the right spinner text for the right action.

**Why:** One boolean cannot tell you *which* button is working. `isSocialLoading` stores the provider name (`"google" | "github" | null`), so Google can say "Redirecting..." while GitHub stays normal.

**Code:**

```tsx
const [isSubmitting, setIsSubmitting] = useState(false);
const [isSocialLoading, setIsSocialLoading] = useState<Provider | null>(null);
```

**How it works:** `isSubmitting` guards the email form; `isSocialLoading` is either `null` (nobody) or the provider currently opening. A union-typed state is often better than several booleans.

**Try it:** Click Google and watch only the Google button change text.

---

## Step 33 — Derived state: `isBusy`

**Goal:** One guard for all buttons.

**Why:** Writing `isSubmitting || isSocialLoading !== null` in five places invites drift. Computing it once makes the intent obvious and keeps the JSX readable.

**Code:**

```tsx
const isBusy = isSubmitting || isSocialLoading !== null;
```

**How it works:** `isBusy` is not state; it is recalculated on every render from state. Do not put it in `useState` — derived values must not be duplicated, or they go stale.

**Try it:** Replace every `isBusy` with the raw expression. It works, but notice how much harder it is to read.

---

# Part 5 — Input hygiene

## Step 34 — `autoComplete` values that password managers understand

**Goal:** Let browsers fill credentials correctly.

**Why:** `autoComplete="email"` on login and `"current-password"` on the password field is what tells Chrome/Safari/1Password "this is a login form". Using `"new-password"` on login confuses managers into suggesting a new password.

**Code:**

```tsx
<Input autoComplete="email" ... />
<Input autoComplete="current-password" ... />
```

**How it works:** The attribute is a hint defined by the HTML spec. Browsers may ignore it, but the common ones respect it, and it is required for good accessibility tooling.

**Try it:** In Chrome, open the page and check that the password manager icon appears in the email field.

---

## Step 35 — `minLength={8}` is a hint, not security

**Goal:** Understand client vs. server validation.

**Why:** `required` and `minLength` are enforced by the browser and can be bypassed with DevTools or `fetch`. They exist for fast feedback; the server must re-check. A password shorter than the stored policy should fail server-side too.

**Code:**

```tsx
<Input type="password" minLength={8} required />
```

**How it works:** On submit, the browser runs constraint validation and blocks submission if a constraint fails. React's `onSubmit` only runs when validation passes. `minLength` counts UTF-16 code units, not characters.

**Try it:** Remove `minLength` in DevTools and submit a 1-character password. The request still reaches your server action.

---

## Step 36 — `disabled={isBusy}` prevents double submits

**Goal:** Stop duplicate requests.

**Why:** A slow network plus an impatient double-click can create two sign-in attempts. Disabling the inputs and buttons while a request is in flight removes the whole class of bug.

**Code:**

```tsx
<Input disabled={isBusy} ... />
<Button type="submit" disabled={isBusy}>...</Button>
```

**How it works:** Disabled controls do not fire events. `isBusy` becomes `true` synchronously in the submit handler, before the `await`, so the second click is ignored.

**Try it:** Throttle the network to "Slow 3G" and click Login twice quickly. Only one request appears in the Network tab.

---

## Step 37 — `pr-10`: making room for the eye icon

**Goal:** Stop text from sliding under the icon.

**Why:** The eye button is absolutely positioned on top of the input's right edge. Without extra right padding, long passwords disappear beneath it.

**Code:**

```tsx
<Input className="pr-10" ... />
```

**How it works:** `pr-10` = `padding-right: 2.5rem`, leaving a 40px gutter where the icon sits.

**Try it:** Remove `pr-10` and type a long password. The last characters get hidden.

---

## Step 38 — Centering the icon with `absolute` + `-translate-y-1/2`

**Goal:** Place a button precisely inside an input.

**Why:** Flexbox cannot center an overlay; absolute positioning can. The pattern is: parent `relative`, child `absolute`, then move it.

**Code:**

```tsx
<div className="relative">
  <Input className="pr-10" />
  <button
    type="button"
    className="absolute right-3 top-1/2 -translate-y-1/2 ..."
  >
```

**How it works:**

- `relative` on the wrapper becomes the positioning context.
- `absolute` takes the button out of flow.
- `right-3` pins it 0.75rem from the right.
- `top-1/2` puts its top edge at the vertical middle.
- `-translate-y-1/2` shifts it up by half its own height → perfect centering.

**Try it:** Remove `-translate-y-1/2`. The icon drops half its height below center.

---

# Part 6 — Wiring the server action

## Step 39 — What `"use server"` actually means

**Goal:** Understand the bridge between the form and the database.

**Why:** The client must not import database code or secrets. A file starting with `"use server"` exports **server actions**: async functions the browser can call over HTTP as if they were local.

**Code:**

```ts
// src/lib/actions/auth-actions.ts
"use server";

import { headers } from "next/headers";
import { auth } from "../auth";

export const signIn = async ({ email, password }: SignInProps) => { ... }
```

**How it works:** Next compiles each exported async function into a server endpoint and gives the client a typed stub. The call looks local (`await signIn(...)`) but is a POST request. Every export **must be async** — a sync export throws a build error.

**Try it:** Add `export const x = 1;` to the file and build. Next rejects non-async exports.

---

## Step 40 — `auth.api.signInEmail` and the session cookie

**Goal:** Verify credentials and start a session.

**Why:** Better Auth owns the users collection, password hashing, and session creation. Calling its API guarantees all three happen consistently.

**Code:**

```ts
const response = await auth.api.signInEmail({
  body: { email, password, callbackURL: "/" },
  headers: await headers()
})
```

**How it works:**

- `body` is validated by Better Auth's schema.
- `callbackURL` is where to go after flows that redirect (OAuth, email verification).
- `await headers()` forwards the incoming request headers, which Better Auth uses for origin checks and cookie handling. In Next 15+/16 `headers()` is async.
- **Cookies are set by the `nextCookies()` plugin**, which must be the **last** plugin in `auth.ts`. Without it, the server action returns a user but the browser never receives a session — you appear logged out after redirect.

**Try it:** Check the Network response of the server action call and look for `Set-Cookie`. Then check DevTools → Application → Cookies.

---

## Step 41 — Return a result object instead of throwing

**Goal:** Give the client something it can render.

**Why:** Errors thrown inside a server action are caught by Next and replaced with a generic message in production. If you want to show "Invalid email or password" in the form, **catch the error and return a plain object**.

**Code:**

```ts
try {
  ...
  return { success: true, message: "...", user: { ... } }
} catch (err) {
  console.error("Sign-in error: ", err);
  return {
    success: false,
    message: err instanceof Error ? err.message : "Invalid email or password. Please try again.",
    user: null,
  }
}
```

**How it works:** Server action arguments and return values must be **serializable** (no functions, no class instances, no `Date` objects you care about). A plain object with `success`/`message`/`user` crosses the boundary cleanly. The `err instanceof Error` guard handles non-Error throws.

**Try it:** Temporarily `throw new Error("boom")` instead of returning. In production mode the client gets a generic error, not "boom".

---

## Step 42 — `signUpEmail` vs `signInEmail` (and the `image` field)

**Goal:** See how the same pattern powers registration.

**Why:** `signUpEmail` takes `name` on top of `email`/`password`, plus an optional `image` and `callbackURL` for email verification. The structure mirrors `signInEmail`, which is why both live in one actions file.

**Code:**

```ts
const response = await auth.api.signUpEmail({
  body: { name, email, password, image, callbackURL: "/" },
  headers: await headers()
})
```

**How it works:** Better Auth inserts a user, hashes the password, and (if email verification is configured) sends a link. `image` is optional — passing `undefined` is fine.

**Try it:** Call `signUp` twice with the same email. The second call rejects with an "already exists" error, which your `catch` turns into a message.

---

## Step 43 — Why the server must validate again

**Goal:** Trust boundaries, not browsers.

**Why:** Anyone can POST to a server action directly with `fetch`. `required`, `type="email"`, and `minLength` are conveniences. Real rules (email format, password length, rate limits) belong on the server.

**How it works:** In this project Better Auth validates the body schema and credentials. If you add custom rules (for example "name ≤ 55 characters" in `updateUser`), implement them in the action — see `updateUser` in `auth-actions.ts` for the pattern: trim, check empty, check length, then call the API.

**Try it:** Send a request with an empty password using `fetch` from the console; the server still rejects it.

---

## Step 44 — Why actions live in `src/lib/actions/`

**Goal:** Keep server code out of components.

**Why:** A client component importing `../auth` directly would try to bundle MongoDB and Better Auth into the browser. Importing a **server action** is safe because Next replaces it with a remote stub. Keeping all actions in one folder makes that boundary obvious.

**Code:**

```tsx
// login-form.tsx (client)
import { signIn, signInSocial } from "@/lib/actions/auth-actions"
```

**How it works:** The `"use server"` directive is per **file**, so every export from `auth-actions.ts` is a callable endpoint. The client only sees function signatures (`(email, password) => Promise<Result>`), never the implementation.

**Try it:** Import `auth` from `../auth` in `login-form.tsx` and run the app. You will get a build error about server-only code.

---

# Part 7 — The submit flow

## Step 45 — `onSubmit` + `e.preventDefault()`

**Goal:** Handle the form in JavaScript instead of a full page reload.

**Why:** A native form submit navigates the browser to the action URL and loses React state. Preventing the default keeps you in the SPA and lets you `await` the server action.

**Code:**

```tsx
const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (isBusy) return;
  ...
}

<form onSubmit={handleEmailAuth}>
```

**How it works:** `onSubmit` fires after the browser's built-in validation passes. `preventDefault()` cancels navigation. The handler is `async`, so React ignores the returned promise — always handle your own errors.

**Try it:** Remove `preventDefault()`. The page reloads and the URL gains a `?` — React state is gone.

---

## Step 46 — `try / catch / finally`: always release the lock

**Goal:** Guarantee the button becomes clickable again.

**Why:** If the request throws and you only reset the flag after `await`, the button stays disabled forever. `finally` runs on success **and** failure.

**Code:**

```tsx
setIsSubmitting(true);
try {
  const res = await signIn({ email, password });
  ...
} catch (err) {
  console.error("Sign-in error:", err);
  setError("Something went wrong. Please try again.");
} finally {
  setIsSubmitting(false);
}
```

**How it works:** `try` runs the happy path; `catch` handles thrown errors; `finally` always runs. On the success path, `router.replace` is called *before* `finally`, but navigation is asynchronous, so the reset still happens.

**Try it:** Throw inside the `try` and confirm the button re-enables.

---

## Step 47 — Render errors with state, not `alert()`

**Goal:** Show errors inside the form.

**Why:** `alert()` blocks the thread, cannot be styled, and is hostile on mobile. An inline paragraph with `role="alert"` is announced by screen readers and stays visible while the user fixes the input.

**Code:**

```tsx
{error && (
  <p role="alert" className="text-sm text-destructive">
    {error}
  </p>
)}
<Input
  aria-invalid={error ? true : undefined}
  ...
/>
```

**How it works:** `error` starts as `""` (falsy), so nothing renders. `role="alert"` makes assistive tech announce new content politely. Setting `aria-invalid` (optional) lets shadcn's `aria-invalid:` styles turn the input red.

**Try it:** Submit a wrong password. The message appears above the fields without a browser popup.

---

## Step 48 — `router.replace("/")` and `router.refresh()`

**Goal:** Navigate to the app **and** update server-rendered data.

**Why:** `replace` sends the user home without leaving `/login` in history (pressing Back should not return to a login form). `refresh` re-fetches Server Components so a header or profile shows the new session immediately instead of the cached anonymous version.

**Code:**

```tsx
toast("Login successful.")
router.replace("/");
router.refresh();
```

**How it works:** `useRouter` from `next/navigation` gives the App Router navigator. `replace` swaps the current history entry. `refresh` invalidates the client router cache without a full reload.

**Try it:** Use `push` instead of `replace`, log in, and press Back. You land on the login page again.

---

## Step 49 — Toasts with `react-hot-toast`

**Goal:** Confirm success without blocking.

**Why:** The redirect is fast but not instant; a short toast reassures the user. `toast.success` is non-blocking and disappears automatically.

**Code:**

```tsx
import toast from "react-hot-toast"

toast.success("Login successful.")
```

**How it works:** `react-hot-toast` renders a portal; you need its `<Toaster />` mounted once in a layout (normally the root layout). The default import is the toast function itself, with methods like `.success`, `.error`.

**Try it:** Add `<Toaster />` to `src/app/layout.tsx` if it is missing, then trigger a toast.

> **Gotcha in the current code:** in `handleSocialAuth`, `toast.success("Login successful.")` runs **after** `window.location.href = res.url`. Setting `location.href` starts navigation immediately, so the toast may never paint. Move it before the assignment, or drop it — the OAuth provider is the real confirmation.

---

## Step 50 — Accessibility polish on the toggle button

**Goal:** Make the eye button usable without sight and without a mouse.

**Why:** An icon-only button has no accessible name. `aria-label` supplies one, and it must describe the **action** ("Show password"), not the icon. `tabIndex={-1}` keeps it out of the tab order; that is a deliberate tradeoff — keyboard users can still toggle with a mouse or screen-reader virtual cursor, but cannot tab to it. If you want full keyboard access, remove `tabIndex={-1}`.

**Code:**

```tsx
<button
  type="button"
  aria-label={showPassword ? "Hide password" : "Show password"}
  tabIndex={-1}
  onClick={() => setShowPassword((visible) => !visible)}
>
```

**How it works:** `aria-label` overrides the button's text content for assistive tech. Because the content is an SVG, there is no text to fall back on — without the label, a screen reader says "button".

**Try it:** Tab through the form with the keyboard. Note where focus stops and what a screen reader would read.

---

# Part 8 — Social login

## Step 51 — Type the providers with a union

**Goal:** Restrict valid provider strings at compile time.

**Why:** `signInSocial("googel")` should fail in the editor, not at runtime. A union type plus the function parameter gives you that for free.

**Code:**

```tsx
type Provider = "google" | "github";

const handleSocialAuth = async (provider: Provider) => { ... }
```

**How it works:** `Provider` is a literal union, not a string. Any other literal is a type error. Because `signInSocial` in `auth-actions.ts` accepts `"google" | "github"`, the types line up end to end.

**Try it:** Change the button call to `handleSocialAuth("twitter")`. TypeScript underlines it.

---

## Step 52 — Per-provider loading text

**Goal:** Show progress only on the clicked button.

**Why:** A global spinner hides which provider is opening. Storing the provider name answers both "is something loading?" and "which one?".

**Code:**

```tsx
setIsSocialLoading(provider);

<Button disabled={isSubmitting || isSocialLoading !== null}>
  {isSocialLoading === "google" ? "Redirecting..." : "Login with Google"}
</Button>
```

**How it works:** Setting the state re-renders; only the branch matching `provider` shows "Redirecting...". The other button stays labeled but is disabled because `isSocialLoading !== null`.

**Try it:** Add a `github` button first, then click Google. Only Google changes.

---

## Step 53 — `signInSocial` returns a URL

**Goal:** Get the provider's authorization URL.

**Why:** The OAuth handshake starts by sending the browser to Google/GitHub. Better Auth builds that URL (with `state`, `code_challenge`, `callbackURL`) on the server; the client only needs to follow it.

**Code:**

```ts
const response = await auth.api.signInSocial({
  body: { provider, callbackURL: "/" }
})

const { url } = response;
if (!url) {
  return { success: false, url: null, message: `Unable to initialize ${provider} sign-in. Please try again.` }
}
return { success: true, url, message: "Social signing successful" }
```

**How it works:** `url` points at the provider's consent screen. The temporary OAuth state is stored in a cookie by Better Auth; `callbackURL` is where the provider sends the user back.

**Try it:** Log `res.url` before navigating. It starts with `https://accounts.google.com/...` or `https://github.com/login/oauth/...`.

---

## Step 54 — `window.location.href`, not `router.push`

**Goal:** Leave the Next.js app for an external domain.

**Why:** `router.push` is for **internal** routes. It tries to fetch and render the target as a React route; an `https://accounts.google.com` URL is not part of your app, so it fails or behaves unpredictably.

**Code:**

```tsx
// ❌ wrong for external URLs
// router.push(res.url);

// ✅ full browser navigation
window.location.href = res.url;
```

**How it works:** Assigning `location.href` triggers a top-level navigation. The whole page unloads, including React state, and the provider takes over.

**Try it:** Try `router.push(res.url)` and watch the console/router error.

---

## Step 55 — Do not reset social loading on success

**Goal:** Avoid a flash of the enabled form while the browser leaves.

**Why:** After `window.location.href = url`, the page is being torn down. Calling `setIsSocialLoading(null)` would re-render the form as clickable for a moment, allowing a second click that starts a competing OAuth flow.

**Code:**

```tsx
// success: intentionally no reset
window.location.href = res.url;

// failure: reset so the user can retry
setIsSocialLoading(null);
```

**How it works:** The loading state stays until the document unloads. On failure, the early `return` path resets it so the UI is not stuck.

**Try it:** Throttle the network and click Google; the button stays in "Redirecting..." until navigation starts.

---

## Step 56 — A real bug worth learning from: the Google/GitHub key

**Goal:** See how object spread and duplicate keys silently break OAuth.

**Why:** This exact bug existed in `src/lib/auth.ts`. The Google credentials were placed under the key `github`:

```ts
// ❌ both branches use the key "github"
socialProviders: {
  ...(githubClientId && githubClientSecret
    ? { github: { clientId: githubClientId, clientSecret: githubClientSecret } }
    : {}),
  ...(googleClientId && googleClientSecret
    ? { github: { clientId: googleClientId, clientSecret: googleClientSecret } }
    : {}),   // ← overwrites the GitHub provider
},
```

**How it works:** Object spread is evaluated left to right, and **later keys win**. The second `github` replaces the first, so:

- `github` ends up holding Google's client id/secret → GitHub OAuth fails.
- `google` is never registered → `signInSocial("google")` fails with a provider-not-found error.

The fix is simply the correct key:

```ts
...(googleClientId && googleClientSecret
  ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
  : {}),
```

**Try it:** Comment out the Google branch and click the Google button. Read the server log — this is how you diagnose "provider not found" errors.

---

# Part 9 — Links to signup and forgot-password

## Step 57 — `<Link>` vs `<a>`

**Goal:** Navigate between internal routes without a full reload.

**Why:** `next/link` intercepts clicks, fetches the target route, and swaps it in. A raw `<a>` triggers a full document reload and loses client state and cache.

**Code:**

```tsx
import Link from "next/link"

<FieldDescription className="text-center">
  Don&apos;t have an account? <Link href="/signup">Sign up</Link>
</FieldDescription>
```

**How it works:** `Link` renders a real `<a href>` (good for SEO and middle-click), but handles left-clicks on the client. `FieldDescription` already styles nested anchors, so no extra classes are needed.

**Try it:** Click "Sign up". The page changes without a white flash; the Network tab shows an RSC request, not a document request.

---

## Step 58 — The forgot-password link

**Goal:** Give the reset flow an entry point.

**Why:** The stock shadcn snippet uses `href="#"`, which scrolls to the top and looks broken. The real route does not exist yet, but the link should point at the intended URL from day one.

**Code:**

```tsx
<Link
  href="/forgot-password"
  className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
>
  Forgot your password?
</Link>
```

**How it works:** The link lands on `src/app/(auth)/forgot-password/page.tsx` once you create it. `ml-auto` pushes it to the right inside the `flex items-center` row that also holds the password label.

**Try it:** Click it now — a 404 proves the route does not exist yet. That is expected until you build it.

> **Heads-up for the next step:** `requestPasswordReset` in `auth-actions.ts` calls Better Auth's `/request-password-reset`. Better Auth **throws** `RESET_PASSWORD_DISABLED` unless `emailAndPassword.sendResetPassword` is configured in `src/lib/auth.ts`. Add an email sender (Nodemailer, Resend, etc.) before wiring the form, or it will always return `{ success: false }`.

---

## Step 59 — Why `href="#"` is a trap

**Goal:** Break a bad habit inherited from templates.

**Why:** `#` is not a placeholder route. It changes the URL, adds a history entry, scrolls to the top, and hides the fact that a page is missing. During development you lose the signal that something is unimplemented.

**How it works:** A bare `#` refers to the current document's top. A real internal path (`/signup`, `/forgot-password`) lets Next route correctly and lets your 404 page tell you what is missing.

**Try it:** Search the codebase for `href="#"`. Replace each one with the intended route, even if that route 404s for now.

---

# Part 10 — Verify, debug, and continue

## Step 60 — Manual test checklist

**Goal:** Prove the page works before calling it done.

**Why:** Happy-path-only testing hides the bugs users hit.

**Checklist:**

- [ ] Empty email + password → browser blocks submit (`required`).
- [ ] Valid email format but wrong password → inline error, no navigation.
- [ ] Correct credentials → toast, redirect to `/`, session cookie present.
- [ ] Double-click Login on Slow 3G → only one request.
- [ ] Eye toggle shows/hides the password and the icon changes.
- [ ] Type after an error → error clears.
- [ ] Google button → consent screen; back button returns cleanly.
- [ ] GitHub button → consent screen.
- [ ] Tab through the form → focus order is sane.
- [ ] `/signup` and `/forgot-password` links point at real paths.

**Try it:** Run through the list once on desktop and once in DevTools device mode.

---

## Step 61 — Reading the two consoles

**Goal:** Know where errors appear.

**Why:** Server action errors are logged in the **terminal** running `next dev`, while React and network errors appear in the **browser** console. Looking in the wrong place wastes time.

**How it works:** `console.error("Sign-in error: ", err)` inside `auth-actions.ts` runs on the server → terminal. Errors thrown in `handleEmailAuth` run in the browser → DevTools. The Network tab shows the POST to the server action endpoint under the `Next-Action` header.

**Try it:** Force an invalid password and check both consoles.

---

## Step 62 — Common errors and what they mean

| Symptom | Likely cause | Where to look |
| --- | --- | --- |
| Button stays on "Signing in..." forever | `setIsSubmitting(false)` missing / not in `finally` | `login-form.tsx` |
| Redirect happens but user still looks logged out | `nextCookies()` missing or not last in `plugins` | `src/lib/auth.ts` |
| `RESET_PASSWORD_DISABLED` | no `emailAndPassword.sendResetPassword` | `src/lib/auth.ts` |
| `Provider not found` on social login | provider key typo (see Step 56) | `src/lib/auth.ts` |
| "You provided a `value` prop without `onChange`" | input is controlled but not writable | `login-form.tsx` |
| "useRouter only works in Client Components" | `"use client"` missing in the file using it | form component |
| `Module not found: Can't resolve 'cn'` | the `cn` package / `@/lib/utils` re-export is missing | `src/lib/utils.ts` |
| Full page reload on submit | `e.preventDefault()` missing | `handleEmailAuth` |
| `Cannot read properties of undefined (reading 'user')` | API threw before returning; check `catch` | `auth-actions.ts` |
| Google/GitHub callback fails | wrong `BETTER_AUTH_URL` or provider callback URL | `.env`, provider dashboard |

**Try it:** Break one thing on purpose (remove `preventDefault`) and confirm the table points you to the cause.

---

## Step 63 — `npx tsc --noEmit`

**Goal:** Catch type errors before the browser does.

**Why:** Next dev compiles per route; `tsc` checks the whole project. Missing ids, wrong prop names, and bad action return types show up here first.

**Code:**

```bash
npx tsc --noEmit
```

**How it works:** `noEmit` type-checks without writing `.js` files. It reads `tsconfig.json`, including the generated `.next/types` route validators.

**Try it:** Run it now. Empty or broken `page.tsx` files surface as "is not a module" errors from `.next/dev/types/validator.ts`.

---

## Step 64 — `npx biome check`

**Goal:** Keep the codebase consistent.

**Why:** Biome catches unused imports (like `import { success } from "better-auth"`), import order, and formatting. Lint failures are cheap to fix now and expensive after a merge.

**Code:**

```bash
npx biome check .
npm run lint      # same thing, via package.json
```

**How it works:** Biome parses the files and applies rules from its config. `--write` (or `npm run format`) applies safe fixes automatically.

**Try it:** Run `npx biome check "src/lib/actions/auth-actions.ts"` and read the unused-import report.

---

## Step 65 — What to build next

**Goal:** Use this page as the pattern for the rest of the auth flow.

**Why:** Every auth screen is the same four-part loop from Step 1, with different server calls.

**Next steps, in order:**

1. **Create `src/app/(auth)/forgot-password/page.tsx`** with an email field and a form that calls `requestPasswordReset(email)`.
2. **Configure `sendResetPassword`** in `src/lib/auth.ts` (Nodemailer/Resend). The callback receives `{ user, url, token }` — email the `url`.
3. **Create `src/app/(auth)/reset-password/page.tsx`** that reads the `token` from the URL and calls `resetUserPassword({ token, newPassword })`.
4. **Reuse the pattern:** state object → `isSubmitting` → `try/catch/finally` → inline `role="alert"` error → redirect on success.
5. **Guard routes:** check `auth.api.getSession({ headers: await headers() })` in a layout or server component and redirect anonymous users.

**Try it:** Copy `login-form.tsx` to `forgot-password-form.tsx` and delete everything except the email field. You now have 80% of the work done.

---

# Appendix A — Final annotated code

## A.1 `src/app/(auth)/login/page.tsx`

```tsx
import { LoginForm } from "../_components/login-form";

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  )
}
```

- **Server Component** — no `"use client"`.
- Relative import into the private `_components` folder.
- Two nested divs: outer centers, inner caps the width.

## A.2 `src/app/(auth)/_components/login-form.tsx`

```tsx
"use client";

import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useState } from "react"
import { signIn, signInSocial } from "@/lib/actions/auth-actions"
import { useRouter } from "next/navigation";
import toast from "react-hot-toast"
import { FaEye, FaEyeSlash, FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { Separator } from "@/components/ui/separator";

type Provider = "google" | "github";

interface FormFields {
  email: string;
  password: string;
}

const initialData: FormFields = { email: "", password: "" };

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSocialLoading, setIsSocialLoading] = useState<Provider | null>(null);
  const [formData, setFormData] = useState<FormFields>(initialData);
  const [showPassword, setShowPassword] = useState(false);

  const isBusy = isSubmitting || isSocialLoading !== null;

  const router = useRouter();

  const handleChange = (field: keyof FormFields, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }))

    if (error) setError("");
  }

  const handleSocialAuth = async (provider: Provider) => {
    if (isBusy) return;

    setError("");
    setIsSocialLoading(provider);

    try {
      const res = await signInSocial(provider);

      if (!res.success || !res.url) {
        setError(res.message ?? "Social sign-in failed. Please try again.");
        setIsSocialLoading(null);
        return;
      }

      window.location.href = res.url;
      toast.success("Login successful.")
    }
    catch (err) {
      console.error("Social sign-in error: ", err);
      setError("Something went wrong. Please try again.");
      setIsSocialLoading(null);
    }
  }

  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isBusy) return;

    setError("");
    setIsSubmitting(true);

    try {
      const res = await signIn({
        email: formData.email,
        password: formData.password
      })

      if (!res.success || !res.user) {
        setError("Invalid email or password.");
        return;
      }

      toast("Login successful.")

      router.replace("/");
      router.refresh();
    }
    catch (err) {
      console.error("Sign-in error:", err);
      setError("Something went wrong. Please try again.");
    }
    finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleEmailAuth}>
            <FieldGroup>

              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  autoComplete="email"
                  placeholder="m@example.com"
                  disabled={isBusy}
                  required
                />
              </Field>

              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Link
                    href="#"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>

                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Your password"
                    value={formData.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    autoComplete="current-password"
                    minLength={8}
                    required
                    disabled={isBusy}
                    className="pr-10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    disabled={isBusy}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                    tabIndex={-1}
                  >
                    {showPassword ? <FaEyeSlash className="size-4" /> : <FaEye className="size-4" />}
                  </button>
                </div>
              </Field>

              <Field>
                <Button type="submit" disabled={isBusy}>
                  {isSubmitting ? "Signing in..." : "Login"}
                </Button>

                <Separator className="h-px bg-gray-200 my-5" />

                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialAuth("google")}
                  disabled={isSubmitting || isSocialLoading !== null}
                >
                  {isSocialLoading === "google" ? "Redirecting..." : "Login with Google"}
                  <FcGoogle />
                </Button>

                <Button
                  variant="outline"
                  type="button"
                  onClick={() => handleSocialAuth("github")}
                  disabled={isSubmitting || isSocialLoading !== null}
                >
                  {isSocialLoading === "github" ? "Redirecting..." : "Login with Github"}
                  <FaGithub />
                </Button>

                <FieldDescription className="text-center">
                  Don&apos;t have an account? <Link href="/signup">Sign up</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

---

# Appendix B — The server actions used by this page

## B.1 `signIn`

```ts
export const signIn = async ({ email, password }: SignInProps) => {
  try {
    const response = await auth.api.signInEmail({
      body: { email, password, callbackURL: "/" },
      headers: await headers()
    })

    return {
      success: true,
      message: "You have successfully signed in.",
      user: {
        id: response.user.id,
        name: response.user.name,
        email: response.user.email,
        image: response.user.image ?? null
      }
    }
  }
  catch (err) {
    console.error("Sign-in error: ", err);

    return {
      success: false,
      message: err instanceof Error
        ? err.message
        : "Invalid email or password. Please try again.",
      user: null,
    }
  }
}
```

**Why the shape is `{ success, message, user }`:** the form checks `res.success` and `res.user` to decide whether to show an error or navigate. `user` is returned so the UI could greet the user immediately; `image` is normalized to `null` so the type is stable.

## B.2 `signInSocial`

```ts
export const signInSocial = async (provider: "google" | "github") => {
  try {
    const response = await auth.api.signInSocial({
      body: { provider, callbackURL: "/" }
    })

    const { url } = response;

    if (!url) {
      return {
        success: false,
        url: null,
        message: `Unable to initialize ${provider} sign-in. Please try again.`
      }
    }

    return { success: true, url, message: "Social signing successful" }
  }
  catch (err) {
    console.error("Social signing error: ", err);

    return {
      success: false,
      user: null,
      message: "Something went wrong. Please try again later."
    }
  }
}
```

**Two details to notice:**

1. The success and failure branches do not share every key (`url` only on success). The client narrows with `!res.success || !res.url`, so TypeScript is satisfied — but keeping return shapes uniform is easier to maintain.
2. The `catch` branch returns `user: null`, but the success branch returns `url`. Harmless here because the caller only reads `success`, `url`, and `message`. Prefer a single result type in new code.

## B.3 The auth configuration this depends on

```ts
// src/lib/auth.ts (abridged)
export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true },
  socialProviders: {
    ...(githubClientId && githubClientSecret
      ? { github: { clientId: githubClientId, clientSecret: githubClientSecret } }
      : {}),
    ...(googleClientId && googleClientSecret
      ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
      : {}),
  },
  plugins: [nextCookies()],
});
```

- `emailAndPassword.enabled` turns on `/sign-in/email` and `/sign-up/email`.
- `socialProviders` is built conditionally so the app still boots without OAuth env vars.
- `nextCookies()` **must be last** so Better Auth can set cookies from a server action.

---

# Appendix C — Glossary

| Term | Meaning in this project |
| --- | --- |
| **App Router** | Next.js routing where folders create URLs and `page.tsx` is the route component. |
| **Route group** | A folder in parentheses, e.g. `(auth)`; groups files without adding a URL segment. |
| **Private folder** | A folder starting with `_`, e.g. `_components`; excluded from routing. |
| **Server Component** | A component that runs only on the server and ships no JS. Default in the App Router. |
| **Client Component** | A component marked `"use client"`; can use state, effects, and browser APIs. |
| **Server action** | An async function exported from a `"use server"` file; callable from the client over HTTP. |
| **Controlled input** | An input whose value comes from React state (`value` + `onChange`). |
| **Derived state** | A value computed from other state during render (`isBusy`), not stored separately. |
| **Session cookie** | An HTTP-only cookie containing the session token; set by Better Auth. |
| **OAuth** | Delegated login via Google/GitHub; ends with a redirect back to your `callbackURL`. |
| **`cn()`** | `clsx` + `tailwind-merge`; merges classes so later utilities win. |
| **cva** | `class-variance-authority`; defines `variant`/`size` class sets (see `button.tsx`). |
| **`headers()`** | Next.js async function returning the request headers; forwarded to Better Auth. |

---

# Appendix D — shadcn default vs. this project (diff map)

| # | Stock shadcn snippet | This project | Why it changed |
| --- | --- | --- | --- |
| 1 | `import { LoginForm } from "@/components/login-form"` | `from "../_components/login-form"` | Colocated next to the route, private folder |
| 2 | No directive on the form | `"use client"` | Uses `useState`, `useRouter`, handlers |
| 3 | `import { cn } from "cn"` | `from "@/lib/utils"` | App code uses the project alias |
| 4 | `<form>` with no handler | `<form onSubmit={handleEmailAuth}>` | Submit through a server action |
| 5 | Uncontrolled inputs | `value` + `onChange` | Controlled state, validation, reset |
| 6 | No email/password state | `useState<FormFields>` | Single source of truth |
| 7 | `<a href="#">` for forgot password | `<Link href="#">` | Client navigation; swap for `/forgot-password` |
| 8 | `<a href="#">` for sign up | `<Link href="/signup">` | Real route |
| 9 | No error UI | `{error && <p role="alert">…}` | Inline, accessible errors |
| 10 | `Button type="submit"` only | `disabled={isBusy}` + loading text | Prevent double submits |
| 11 | Plain password input | Eye toggle + `pr-10` + `absolute` button | Usability and typography |
| 12 | No `autoComplete` | `email` / `current-password` | Password-manager support |
| 13 | No `minLength` | `minLength={8}` | Browser-level hint |
| 14 | Google button inert | `onClick={() => handleSocialAuth("google")}` | Real OAuth |
| 15 | No GitHub button | `handleSocialAuth("github")` | Second provider |
| 16 | No icons | `FcGoogle`, `FaGithub`, `FaEye/FaEyeSlash` | Visual clarity |
| 17 | No redirect | `router.replace("/")` + `router.refresh()` | Finish the login flow |
| 18 | No feedback | `toast()` / `toast.success()` | Confirmation |
| 19 | No loading state | `isSubmitting` / `isSocialLoading` | Per-action feedback |
| 20 | No `name` attributes | `name="email"`, `name="password"` | Semantics / future native forms |

---

## Final mental model

```text
User types
   ↓
onChange → setFormData (client state)
   ↓
Submit → preventDefault
   ↓
signIn()  ── server action ──▶  auth.api.signInEmail
   │                                  ↓
   │                          verify + create session
   │                                  ↓
   │                          Set-Cookie (nextCookies)
   ↓                                  ↓
{ success, message, user } ◀──────────┘
   ↓
success? → toast → router.replace("/") → router.refresh()
failure? → setError → <p role="alert"> → user fixes input
```

If you can redraw that diagram from memory and explain each arrow, you can build the forgot-password and reset-password pages yourself.
