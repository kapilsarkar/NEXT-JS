# Next.js Route Handlers Revision Guide

## 🔍 Code Review & Bug Fixes

Overall, your folder structure and understanding of `GET` and `POST` Route Handlers in the Next.js App Router are spot-on! However, there are **two critical errors** in your frontend file that will break your build:

### 1. File Naming Typo

* **Your code:** `apge.jsx`
* **Fix:** Rename it to `page.jsx` (or `page.tsx` if using TypeScript). Next.js strictly requires the file to be named `page` to make the route publicly accessible.

### 2. TypeScript Syntax inside a `.jsx` File & Wrong Event Type

* **Your code:**

  ```javascript
  import { useState, SubmitEvent } from "react";
  // ...
  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
  ```

* **The Issues:**
  1. Type annotations like `: SubmitEvent<HTMLFormElement>` are **TypeScript** syntax. Using them in a `.jsx` (JavaScript) file will cause a syntax error.
  2. In React, form submission events use `FormEvent`, not `SubmitEvent`.
* **Fix (for JavaScript `page.jsx`):** Remove the type annotations completely:

  ```javascript
  import { useState } from "react";
  // ...
  const handleSubmit = async (e) => {
  ```

  *(Note: If you want to use TypeScript, rename the file to `page.tsx` and use `React.FormEvent<HTMLFormElement>`).*

### 💡 Bonus Best Practices (Optional Improvements)

* **HTTP Status Codes:** When creating a resource in a `POST` request, it is standard practice to return a `201 Created` status code:

  ```javascript
  return Response.json({ success: true, ... }, { status: 201 });
  ```

* **Error Handling:** In your `GET` and `POST` routes, consider wrapping your logic in `try...catch` blocks in case the external API fails or the client sends invalid JSON.

---

## 📁 Project Folder Structure

In the Next.js App Router, API endpoints are created using `route.js` (or `route.ts`) files inside the `app/` directory. Placing them inside an `api/` folder is a great convention to keep backend routes organized.

```text
app/
├── api/
│   ├── hello/
│   │   └── route.js      # Endpoint: GET /api/hello
│   └── todo/
│       └── route.js      # Endpoint: POST /api/todo
└── page.jsx              # Frontend UI: /
```

> ⚠️ **Important Rule:** You cannot have a `page.js` and a `route.js` in the exact same folder level, as they will conflict.

---

## 🛠️ Core Concepts Learned

### 1. `GET` Route Handler (`app/api/hello/route.js`)

Used to fetch and return data to the client. Next.js uses the standard Web `Request` and `Response` APIs.

```javascript
export async function GET(request) {
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/todos");
    const data = await res.json();
    
    return Response.json({ data }, { status: 200 });
  } catch (error) {
    return Response.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
```

### 2. `POST` Route Handler (`app/api/todo/route.js`)

Used to receive data from the client (e.g., from a form submission), process it (like saving to a database), and return a confirmation.

```javascript
export async function POST(request) {
  try {
    // 1. Parse incoming JSON body from the client
    const body = await request.json();
    const { title, completed } = body;

    // 2. Database logic goes here...

    // 3. Return JSON response with 201 (Created) status
    return Response.json(
      {
        success: true,
        message: "Todo created successfully",
        todo: { title, completed },
      },
      { status: 201 }
    );
  } catch (error) {
    return Response.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}
```

### 3. Connecting Frontend to Backend (`app/page.jsx`)

To handle user interactions like form submissions and state updates (`useState`), you must mark the component with `"use client"` at the very top of the file.

```jsx
"use client";
import { useState } from "react";

export default function Home() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/todo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, completed: false }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage("Todo created: " + data.todo.title);
        setTitle("");
      } else {
        setMessage("Failed to create todo");
      }
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Welcome to the Home Page</h1>
      <h2>Create Todo</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Your Todo Title"
          value={title}
          required
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit"}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}
```

---

## 📝 Quick Revision Checklist

* \[x\] **Supported HTTP Methods:** `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, and `OPTIONS`.
* \[x\] **Reading Request Body:** Always use `await request.json()` to extract JSON data sent from the client.
* \[x\] **Sending Responses:** Use `Response.json(data, { status: 200 })` (or `NextResponse.json()` if you need advanced features like setting cookies).
* \[x\] **Caching Note:** In Next.js, `GET` handlers are dynamic (uncached) by default unless configured otherwise, whereas `POST` handlers are always dynamic.

---

## Next.js Route Handlers Revision Guide

## 🔍 Code Review & Bug Fixes (Part 2 Update)

You're doing a great job progressing into dynamic backend concepts like Query Parameters, Headers, and Cookies! Your understanding of `await headers()` and `await cookies()` (which became asynchronous in Next.js 15+) is spot-on.

Here are a few minor bugs and cleanups to fix in your new code:

### 1. Typo in Folder Path Description

* **Your note:** *"created a user folder inside api folder... and inside that hello folder created a route.js"*
* **Clarification:** Based on your code, you likely meant `app/api/user/route.js` (or `app/api/user/hello/route.js`). Make sure the folder structure matches the exact URL path you intend to visit!

### 2. Unclosed HTML Tag in `Response`

* **Your code:** `return new Response("<h1>Hello World<h1>", ...)`
* **The Issue:** The closing tag is missing a forward slash (`/`).
* **Fix:** Change it to `"<h1>Hello World</h1>"`.

### 3. Extra Parentheses in `Response.json`

* **Your code:** `return Response.json((data))`
* **Fix:** Clean up the double parentheses to `return Response.json(data)`.

### 4. Mixing Cookie Setting Approaches

* **Observation:** You used **both** `cookieStore.set("theme", "dark")` (the modern Next.js helper) **and** `"set-cookie": "username=kapil"` inside the `new Response()` headers.
* **Best Practice:** While both work, stick to `cookieStore.set()` whenever possible—it is cleaner, safer, and automatically handles formatting options like `httpOnly`, `path`, and `maxAge`.

---

## 📁 Updated Project Folder Structure

```text
app/
├── api/
│   ├── hello/
│   │   └── route.js      # GET /api/hello?userId=1&completed=true (Query Params)
│   ├── todo/
│   │   └── route.js      # POST /api/todo (Request Body)
│   └── user/
│       └── route.js      # GET /api/user (Headers, Cookies & HTML Response)
└── page.jsx              # Frontend UI: /
```

---

## 🛠️ Core Concepts Learned (Day 2)

### 1. Handling Query Parameters (`app/api/hello/route.js`)

Query parameters are key-value pairs appended to a URL after a `?` (e.g., `?userId=1&completed=true`). You can extract them using the standard Web `URL` API and forward them to external APIs.

```javascript
export async function GET(request) {
  // 1. Parse the incoming request URL
  const url = new URL(request.url);
  const { searchParams } = url;

  // 2. Prepare the external API URL
  const apiUrl = new URL("https://jsonplaceholder.typicode.com/todos");

  // 3. Forward all incoming query parameters to the external API
  searchParams.forEach((value, key) => {
    apiUrl.searchParams.append(key, value);
  });

  // 4. Fetch and return the filtered data
  const res = await fetch(apiUrl);
  const data = await res.json();

  return Response.json(data);
}
```

> 💡 **Pro Tip:** If you use `NextRequest` instead of standard `Request` (`export async function GET(request)` -> `request.nextUrl.searchParams`), Next.js gives you direct access to `searchParams` without needing `new URL(request.url)`.

---

### 2. Headers, Cookies & Custom Responses (`app/api/user/route.js`)

Next.js provides built-in async functions (`headers()` and `cookies()`) from `next/headers` to read incoming request metadata and manage browser cookies.

```javascript
import { headers, cookies } from "next/headers";

export async function GET(request) {
  // 1. Reading Request Headers (Async in Next.js 15+)
  const reqHeaders = await headers();
  const userAgent = reqHeaders.get("user-agent");
  console.log("User-Agent:", userAgent);

  // 2. Reading & Setting Cookies via Next.js Cookie Store
  const cookieStore = await cookies();
  
  // Set a cookie
  cookieStore.set("theme", "dark");
  
  // Read a cookie (returns an object: { name: 'theme', value: 'dark' })
  const theme = cookieStore.get("theme");
  console.log("Theme Cookie:", theme);

  // 3. Returning raw HTML and manual Set-Cookie headers
  return new Response("<h1>Hello World</h1>", {
    headers: {
      "content-type": "text/html",
      "set-cookie": "username=kapil; Path=/; HttpOnly",
    },
  });
}
```

---

## 📝 Revision Checklist (Days 1 & 2)

* \[x\] **HTTP Methods:** Export async functions named `GET`, `POST`, `PUT`, `PATCH`, `DELETE` inside `route.js`.
* \[x\] **Request Body (`POST`):** Extract JSON payloads using `await request.json()`.
* \[x\] **Query Params (`GET`):** Parse using `new URL(request.url).searchParams` (or `request.nextUrl.searchParams`).
* \[x\] **Headers:** Use `const reqHeaders = await headers()` from `"next/headers"` and read with `.get("header-name")`.
* \[x\] **Cookies:** Use `const cookieStore = await cookies()` from `"next/headers"` to `.get()` and `.set()` cookies cleanly.
* \[x\] **Custom Responses:** Use `Response.json(data)` for JSON APIs, or `new Response(body, { headers })` when returning HTML, plain text, or custom headers.
