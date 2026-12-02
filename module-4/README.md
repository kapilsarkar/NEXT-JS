# Next.js App Router: Server Components vs. Client Components

In the Next.js App Router, **every component is a Server Component by default**. You only opt into a Client Component by placing `"use client"` at the very top of a file (above all imports).

---

## 1. Server Components vs. Client Components

| Feature | Server Components (Default) | Client Components (`"use client"`) |
| :--- | :--- | :--- |
| **Directive** | None required | `"use client"` at line 1 (above imports) |
| **Execution Environment** | Server only | Pre-rendered on server, hydrated and executed in browser |
| **Data Fetching** | Direct `async/await` (DB queries, backend APIs, file system) | `useEffect`, TanStack Query, SWR, or props passed from Server Components |
| **React Hooks** | Not allowed (`useState`, `useEffect`, `useRef`, `useContext`) | Full access to all React hooks |
| **Event Handlers** | Not allowed (`onClick`, `onChange`, `onSubmit`) | Full access to DOM events |
| **Browser APIs** | Not allowed (`window`, `document`, `localStorage`, `alert()`) | Full access to browser APIs |
| **Next.js Routing Hooks** | Not allowed (`usePathname`, `useSearchParams`, `useRouter`) | Full access (`usePathname`, `useSearchParams`, `useRouter`) |
| **Client JS Bundle** | Zero JavaScript shipped to the browser | Included in the browser JavaScript bundle |

---

## 2. When and Where to Use Each

### Use Server Components (Default)

* **Where:** `page.jsx`, `layout.jsx`, static UI sections, headers, footers, and data-fetching wrappers.
* **When:**
  * Fetching data from a database or backend API.
  * Keeping API keys, tokens, and sensitive business logic strictly on the server.
  * Rendering static markup, `<Link>`, and `<Image>` without adding client-side JavaScript.

### Use Client Components (`"use client"`)

* **Where:** Small, isolated interactive leaf components inside `app/components/`.
* **When:**
  * Managing local UI state (`useState`, `useReducer`) or lifecycle effects (`useEffect`).
  * Handling user interactions (`onClick`, `onChange`, `onSubmit`).
  * Calling browser-only APIs (`alert()`, `localStorage`, `window`).
  * Reading client navigation state (`usePathname()`, `useSearchParams()`).

---

## 3. How to Use & Structure Them (Best Practice)

Keep `page.jsx` as a **Server Component** and move interactive state (`useState`) and event handlers (`onClick`) down into small **Client Component** leaves.

### Folder Structure

```text
app/
├── page.jsx                        # Server Component (no "use client")
└── components/
    ├── client-com.jsx              # Client Component ("use client")
    └── profile-actions.jsx         # Client Component ("use client")
```

## Code Example

### 1. Client Component Leaf (`app/components/client-com.jsx`)

- Uses "use client", useState, and onClick.

```js
"use client";
import { useState } from "react";

const ClientComp = () => {
  const [userName, setUserName] = useState("Piku Sarkar");

  return (
    <div>
      <h2>Client Component</h2>
      <p>{userName}</p>
      <button onClick={() => setUserName("Hrithik Roashan")}>
        Change Full Name
      </button>
    </div>
  );
};

export default ClientComp;
```

## 2. Interactive Profile Leaf (`app/components/profile-actions.jsx`)

- Extracts `useState` and `alert()` out of `HomePage` so the parent page remains a Server Component.

```js
"use client";
import { useState } from "react";

const ProfileActions = () => {
  const [name, setName] = useState("Kapil");

  return (
    <div>
      <h2>{name}</h2>
      <button onClick={() => setName("Kapil Sarkar")}>Change Name</button>
      <button onClick={() => alert("Hello Kapil Sarkar")}>Click Me</button>
    </div>
  );
};

export default ProfileActions;
```

## 3. Server Component Page (`app/page.jsx`)

- Renders static page structure on the server and composes the interactive Client Components inside it.

```js
import ClientComp from "./components/client-com";
import ProfileActions from "./components/profile-actions";

const HomePage = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-3xl font-bold">Home Page</h1>
      <ProfileActions/>
      <ClientComp/>
    </main>
  );
};

export default HomePage;
```

## 4. Key Composition Rules

1. Server → Client Import: A Server Component can directly import and render a Client Component.

2. Client → Server Restriction: A Client Component cannot directly import a Server Component. To render a Server Component inside a Client Component, pass it as children or a prop from a parent Server Component.

3. Directive Boundary: Adding "use client" to a file makes all modules imported into that file part of the client bundle—push "use client" as far down the component tree as possible.

