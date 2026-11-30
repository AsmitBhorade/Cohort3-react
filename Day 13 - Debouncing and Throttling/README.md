# Day 13 — Debouncing, Throttling, Lazy Loading, Loaders, and Axios

## Your files at a glance

| File | What it currently does |
|---|---|
| `src/App.jsx` | Fetches products, debounces product filtering, throttles scroll handling |
| `src/apis/usersApi.jsx` | Requests FakeStore users |
| `src/routes/AppRoutes.jsx` | Defines routes, lazy-loads About and Contact, runs `getUsers` as About’s loader |
| `src/pages/About.jsx` | Displays About text; does not currently display loader data |
| `src/pages/Contact.jsx` | Displays Contact text |
| `src/layouts/MainLayout.jsx` | Shared layout for child routes; route pages render where it uses `<Outlet />` |

---

## 1. Debouncing — used in `App.jsx`

### Need and use

Typing can trigger an event for every character. Debouncing waits until the user pauses, then runs the work once.

**Common uses:** search boxes, autocomplete, and input validation.

**Your implementation:** waits 700 ms after typing, then filters the product list. This is **client-side filtering**; it does not make a new API request for each search.

### Current flow

```text
Input changes
  → setSearchData(...)
  → React renders again
  → useEffect clears the previous timer
  → user pauses for 700 ms
  → filteredData() runs
```

### Your code, explained

```jsx
// filepath: src/App.jsx
const [searchData, setSearchData] = useState(null);
```

- Stores the text typed into the search input.
- Starts as `null`; after typing, it becomes a string.

```jsx
<input onChange={(e) => setSearchData(e.target.value)} />
```

- `onChange` runs when the input changes.
- `e.target.value` is the current input text.
- `setSearchData` updates React state.

```jsx
useEffect(() => {
  if (!searchData) return;

  let timeout = setTimeout(() => {
    filteredData();
  }, 700);

  return () => clearTimeout(timeout);
}, [searchData]);
```

- The effect runs when `searchData` changes.
- `if (!searchData) return` skips filtering when the search is empty.
- `setTimeout` waits 700 ms before calling `filteredData`.
- Cleanup cancels the previous timer if the user types again before 700 ms.
- `[searchData]` means the effect responds to search changes.

### Important issues in the current filtering

`filteredData` filters `productsData` and then replaces `productsData` with the filtered result:

```jsx
setProductsData(result);
```

This causes problems:

- Searching again filters the already-filtered list, not the original list.
- Clearing the search does not restore all products because the effect skips empty search.
- If the user types before the API finishes loading, the filter may run on an empty list. When products arrive, the effect does not run again unless the search changes.

**Better idea:** Keep the complete API result unchanged and calculate a separate filtered list from it.

```jsx
const [productsData, setProductsData] = useState([]);
const [searchData, setSearchData] = useState("");

const filteredProducts = productsData.filter((product) =>
  product.title.toLowerCase().includes(searchData.trim().toLowerCase())
);
```

For debouncing, use the settled search text in the filter instead of `searchData`.

### Debouncing limitations and mistakes

- A long delay makes results feel slow; a short delay may still do too much work.
- Cleanup is important so old timers do not run.
- Debouncing does not cancel a network request that has already started.
- Don’t replace the original list with filtered results if users need to search again or clear the search.

---

## 2. Throttling — used in `App.jsx`

### Need and use

Scroll events can fire many times while the user scrolls. Throttling limits how often the handler runs.

**Common uses:** scroll tracking, resizing, and pointer movement.

### Current behavior

Your code allows a scroll handler to run, then blocks further runs for **10 seconds**. This is a long interval, so scroll updates may appear very infrequently.

`throttle` is declared inside the component, but the event handler created by the mount effect closes over its own value. It can work, but a ref makes the persistent throttle flag clearer and avoids relying on that closure behavior.

### Recommended throttle version

```jsx
// filepath: src/App.jsx
import { useEffect, useRef, useState } from "react";

const [scrollY, setScrollY] = useState(0);
const isThrottled = useRef(false);

useEffect(() => {
  let timeoutId;

  const handleScroll = () => {
    if (isThrottled.current) return;

    isThrottled.current = true;
    setScrollY(window.scrollY);

    timeoutId = setTimeout(() => {
      isThrottled.current = false;
    }, 200);
  };

  window.addEventListener("scroll", handleScroll);

  return () => {
    window.removeEventListener("scroll", handleScroll);
    clearTimeout(timeoutId);
  };
}, []);
```

### Line-by-line flow

- `useRef(false)` stores the throttle flag between renders without causing a render itself.
- `addEventListener` starts listening for scroll events.
- `if (isThrottled.current) return` ignores events while the interval is active.
- `isThrottled.current = true` starts the interval.
- `setScrollY(window.scrollY)` stores the current scroll position.
- `setTimeout` re-enables the handler after 200 ms.
- Cleanup removes the listener and clears any pending timer.
- `[]` means this effect is set up when the component mounts.

To display the value, render it in JSX, for example:

```jsx
<p>Scroll position: {scrollY}</p>
```

### Throttle types

- **Leading:** runs immediately, then limits later calls. The example above is leading.
- **Trailing:** runs once more at the end of the interval with the latest event data.
- Some throttle utilities support both.

### Throttling limitations and mistakes

- Too long an interval makes updates feel delayed.
- The simple version does not run a final trailing call.
- Remove event listeners and clear timers during cleanup.
- Use a ref or a reusable throttle utility to make timing state persist clearly.

### Debounce vs. throttle

| Debounce | Throttle |
|---|---|
| Runs after activity pauses | Runs at most once per interval |
| Search typing | Scroll or resize events |
| May wait until activity stops | Can keep running during activity |

---

## 3. Axios and `usersApi.jsx`

### Need and use

Axios sends HTTP requests. Keeping a request in an API function separates server communication from page UI and makes the function reusable.

### Current implementation

```jsx
// filepath: src/apis/usersApi.jsx
import axios from "axios";

export let getUsers = async () => {
  console.log("api wala function chala");
  let res = await axios.get("https://fakestoreapi.com/users");
  console.log(res.data);
};
```

### Current flow and issue

1. `import axios` makes Axios available.
2. `getUsers` defines an asynchronous function.
3. `axios.get(...)` sends a GET request to FakeStore.
4. `await` waits for the response.
5. `res.data` contains the user data.
6. `console.log(res.data)` prints the data.
7. **The function does not return the data.** Therefore, callers receive `undefined`.

### Fix: return the data

```jsx
// filepath: src/apis/usersApi.jsx
import axios from "axios";

export const getUsers = async () => {
  const response = await axios.get("https://fakestoreapi.com/users");
  return response.data;
};
```

Now a caller can use the result:

```jsx
const users = await getUsers();
```

### Terms

- **API:** A service that provides data or actions to another program.
- **Endpoint:** The URL for a particular API resource; here, `/users`.
- **GET request:** An HTTP request used to retrieve data.
- **Promise:** A result that will be available later.
- **`async` / `await`:** Syntax for working with Promises.
- **Response:** The server’s reply.
- **`response.data`:** The data body returned by the API.

### Request cancellation

An `AbortSignal` can stop a request that is no longer needed. Axios supports passing a signal:

```jsx
// filepath: src/apis/usersApi.jsx
export const getUsers = async (signal) => {
  const response = await axios.get("https://fakestoreapi.com/users", {
    signal,
  });

  return response.data;
};
```

---

## 4. Code splitting

### Need and use

Code splitting divides JavaScript into smaller files called **chunks**. A page’s code can then be downloaded when that page is needed, rather than loading every page immediately.

**Common use:** Larger or less frequently visited pages.

### Terms

- **Bundle:** JavaScript files the app sends to the browser.
- **Chunk:** A smaller JavaScript file produced by splitting the bundle.
- **Dynamic import:** `import("../pages/About")`; loads a module asynchronously.

Code splitting changes **when** code loads; it does not remove the code from the app.

---

## 5. `lazy` and `Suspense` — used in `AppRoutes.jsx`

Your app uses `React.lazy` for About and Contact. It does **not** use React Router’s route-level `lazy` option.

### Current code, explained

```jsx
// filepath: src/routes/AppRoutes.jsx
import { lazy, Suspense } from "react";

let About = lazy(() => import("../pages/About"));
let Contact = lazy(() => import("../pages/Contact"));
```

- `lazy` comes from React.
- `import(...)` dynamically loads the page module.
- The import happens when React first needs to render that page.
- `About.jsx` and `Contact.jsx` use `export default`, which works with this `lazy` syntax.

```jsx
<Suspense fallback={<h1>Loading About</h1>}>
  <About />
</Suspense>
```

- `Suspense` catches the “component code is still loading” state.
- The fallback is shown while the About chunk downloads.
- Once loaded, `<About />` is displayed.
- Contact uses the same pattern with its own fallback.

### Types of lazy loading in this project’s context

1. **React lazy loading — used here**
   - `lazy(() => import(...))`
   - Requires a `<Suspense>` boundary.

2. **React Router route lazy loading — not used here**
   - Uses the route property `lazy: () => import(...)`.
   - This is a different router feature; don’t confuse it with `React.lazy`.

### Limitations and mistakes

- A component loaded with `React.lazy` must be rendered inside `<Suspense>`.
- The imported file must have a default export for this syntax.
- `Suspense` does not automatically display an error if the chunk fails to load; an Error Boundary is needed for that.
- `Suspense` is not a general-purpose loading indicator for every Axios request.

---

## 6. React Router loader — used in `AppRoutes.jsx`

### Need and use

A **loader** fetches data for a route before the route is displayed. It is useful when a page needs route data to render.

Your About route has this loader:

```jsx
{
  path: "about",
  loader: getUsers,
  hydrateFallbackElement: <h1>Loading users data</h1>,
  element: (
    <Suspense fallback={<h1>Loading About</h1>}>
      <About />
    </Suspense>
  ),
}
```

### Current flow

1. The user visits `/about`.
2. React Router calls `getUsers` as the route loader.
3. `getUsers` requests FakeStore users.
4. Currently, `getUsers` returns nothing, so the loader result is `undefined`.
5. `About` renders, but it does not read or display loader data.

### Important mismatch in the current code

`About.jsx` imports `getUsers` and Axios but does not use either. The route already calls `getUsers` as a loader. To use the loader’s result, the page should read it using `useLoaderData()`—and `getUsers` must return `response.data`.

```jsx
// filepath: src/pages/About.jsx
import { useLoaderData } from "react-router";

export default function About() {
  const users = useLoaderData();

  return (
    <section>
      <h1>Hey, I'm About</h1>
      <p>Users loaded: {users.length}</p>
    </section>
  );
}
```

`useLoaderData()` reads the result returned by the matching route loader.

### `hydrateFallbackElement` vs. `Suspense` fallback

- `Suspense fallback` is used here while the lazy page **code** loads.
- `hydrateFallbackElement` is related to **hydration**—React attaching to server-rendered HTML. It is not the usual loading UI for client-side route navigation.
- To show route-navigation loading UI, React Router provides `useNavigation()` in a layout or other route component.

### Loader limitations and mistakes

- Loaders work with a data router such as `createBrowserRouter`, which your routes use.
- A loader is a regular function, not a React component. Do not call React hooks inside it.
- A loader should return the data the route needs.
- Handle loader failures using route error UI, such as `errorElement`.
- Pass `request.signal` to Axios when cancellation is useful.

### Loader vs. `useEffect`

| Loader | `useEffect` |
|---|---|
| Connected to a route | Connected to a component |
| Router runs it during route loading | Component renders, then effect runs |
| Read result with `useLoaderData()` | Usually store result in state |
| Good for route-required data | Good for component-specific fetching |

---

## 7. How the concepts fit together in your project

```text
App.jsx:
  Axios GET /products
    → productsData
    → search input updates searchData
    → debounce waits 700 ms
    → filter products
  Scroll event
    → throttle limits updates
    → scrollY state

AppRoutes.jsx:
  Visit /about
    → getUsers loader runs
    → FakeStore GET /users
    → About route displays
    → React.lazy loads About code if needed
    → Suspense displays a fallback while About code loads
```

**Data and code are different:**

- Axios and loaders fetch **data**.
- `lazy` and dynamic imports fetch **component code**.
- Debouncing and throttling control **how often work runs**.
- `Suspense` displays a fallback for supported loading work, such as a lazy component.

## Quick choice guide

```text
Typing/search?                 → Debounce
Scroll/resize?                 → Throttle
Large page code?               → Code splitting + lazy loading
Route needs data?              → Loader
Component needs its own data?  → useEffect + state
Reusable HTTP request?         → API function, such as getUsers
```

## Fix-first checklist

- [ ] Make `getUsers` return `response.data`.
- [ ] Decide whether About should use the users loader; currently its result is unused.
- [ ] Keep the original products list separate from filtered results.
- [ ] Make clearing the search show all products again.
- [ ] Use a shorter scroll throttle interval if frequent updates are intended.
- [ ] Display `scrollY` if the scroll value should be visible.
- [ ] Add visible loading and error UI for product/user requests.
- [ ] Keep `Suspense` for lazy page-code loading; use router loading UI for route data.