# Redux Toolkit in This Project

A simple guide to the Redux concepts used in this project: what they mean, why they are useful, where they appear in the code, and how data flows through them.

## 1. Why use Redux?

A component can keep its own small, temporary data with React's `useState`. Redux is useful when several parts of an app need the same data or need to update it consistently—for example, a shopping cart shown in a product list, header, and checkout page.

This project uses Redux Toolkit (RTK), which makes Redux easier to set up. The current counter is connected to React. The cart reducer is registered in the store, but the current `App.jsx` does not use it yet.

## 2. The data flow

```text
User clicks a button
    ↓
React calls dispatch(actionCreator())
    ↓
The Redux store receives the action
    ↓
The matching reducer calculates updated state
    ↓
useSelector reads the updated state
    ↓
React renders the updated value
```

A reducer does not directly tell the page what to show. It updates Redux state; `useSelector` reads that state, and React renders it.

## 3. Files in this implementation

| File | What it does |
|---|---|
| `src/main.jsx` | Starts React and wraps the app in Redux's `<Provider>`. |
| `src/app/store.jsx` | Creates the Redux store and registers the counter and cart reducers. |
| `src/features/counterSlice.jsx` | Defines the counter's initial state, update logic, and actions. |
| `src/features/cartSlice.jsx` | Defines the cart's initial state and cart actions. Its remove action is not implemented yet. |
| `src/App.jsx` | Reads the counter and dispatches its increment/decrement actions. |

## 4. Important terms

- **State:** The current data. This project's state contains a counter and cart.
- **Store:** The central place that holds Redux state and processes dispatched actions.
- **Reducer:** A function that calculates the next state from the current state and an action.
- **Slice:** An RTK feature module that groups initial state, reducers, and generated action creators.
- **Case reducer:** A function for one specific action, such as `increment`.
- **Action:** A plain object describing what happened. It has a `type`; it may also have a `payload` with data.
- **Action creator:** A function that creates an action. RTK generates these from the slice's `reducers` option.
- **Payload:** Data carried by an action. `addToCart(product)` places `product` in the action's payload.
- **Dispatch:** The function that sends an action to the store. Creating an action is not enough; dispatch it to change state.
- **Selector:** A function that picks data from the store. `useSelector` subscribes a component to the selected data.
- **Provider:** A React component that makes the Redux store available to components beneath it.
- **Immer:** A library used by RTK. It lets case reducers use mutation-looking code such as `state.count++` while producing an immutable state update.
- **Root state:** The complete state object managed by the store.
- **Middleware:** Code that can run during dispatch workflows. RTK configures standard middleware in `configureStore`; middleware is useful for workflows such as async requests.

## 5. The store — `src/app/store.jsx`

```jsx
import { configureStore } from '@reduxjs/toolkit'
import counterReducer from "../features/counterSlice"
import cartReducer from "../features/cartSlice"

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    cart: cartReducer,
  }
})
```

Line by line:

1. `configureStore` is RTK's helper for creating the Redux store.
2. Import the default reducer from the counter slice and name it `counterReducer` in this file.
3. Import the default reducer from the cart slice and name it `cartReducer`.
4. Create and export the store so the React app can use it.
5. Register the feature reducers. The keys `counter` and `cart` become the paths for their state.

The initial root state therefore looks like this:

```js
{
  counter: { count: 0 },
  cart: { cartItems: null }
}
```

The store keys are important: counter data is at `state.counter`, and cart data is at `state.cart`. These keys come from `configureStore`, not from the slice's `name`.

## 6. The counter slice — `src/features/counterSlice.jsx`

```jsx
import { createSlice } from "@reduxjs/toolkit";

const counterSlice = createSlice({
  name: "Counter",
  initialState: {
    count: 0,
  },
  reducers: {
    increment: (state) => {
      state.count++;
    },
    decrement: (state) => {
      state.count--;
    }
  }
})

export default counterSlice.reducer;
export const { increment, decrement } = counterSlice.actions;
```

Line by line:

1. Import `createSlice`, RTK's helper for creating a slice.
2. `name` identifies this slice in generated action types. Because the name is `Counter`, the types are `Counter/increment` and `Counter/decrement`.
3. `initialState` says the counter starts at zero.
4. `reducers` defines the state changes this slice can handle. This is an object of case reducers; it is not the same as the final combined reducer exported below.
5. The `increment` case reducer increases the draft state's count.
6. The `decrement` case reducer decreases it.
7. `state.count++` looks like direct mutation, but is safe inside an RTK case reducer because Immer creates the immutable update.
8. `counterSlice.reducer` is the reducer function registered in the store.
9. `counterSlice.actions` contains the generated action creators. Exporting them lets components import and dispatch them.

The action creators `increment()` and `decrement()` do not need a payload. They describe the action; the case reducers define what that action does to state.

## 7. The cart slice — `src/features/cartSlice.jsx`

```jsx
import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cartItems: null,
  },
  reducers: {
    addToCart: (state, action) => {
      state.cartItems = action.payload;
    },
    removeFromCart: () => {
    }
  }
})

export const { addToCart, removeFromCart } = cartSlice.actions;
export default cartSlice.reducer;
```

Line by line:

1. Import `createSlice`.
2. `name: "cart"` is used to create action types such as `cart/addToCart`.
3. `cartItems` starts as `null`.
4. `addToCart` receives the current draft `state` and the dispatched `action`.
5. `action.payload` is the value passed to `addToCart(...)`.
6. The current reducer assigns that payload to `cartItems`. This **replaces** the current value; it does not append a product to a list.
7. `removeFromCart` is currently empty. Dispatching it will not change the state.
8. Export the generated action creators and the reducer, so other files can use them.

For example, `dispatch(addToCart(product))` sends `product` in the action payload. The current `App.jsx` does not import or dispatch either cart action, so the cart remains at its initial state in the current UI.

For a typical product list, `cartItems: []` is often a more useful initial value than `null`. A working cart still needs logic to add and remove items and a decision about duplicate products and quantities.

## 8. Connecting React and Redux — `src/main.jsx`

```jsx
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from "react-redux"
import { store } from './app/store.jsx'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>
)
```

Line by line:

1. Import React's root-rendering function.
2. Load the app's stylesheet.
3. Import the root `App` component.
4. Import React Redux's `Provider`.
5. Import the store created in `store.jsx`.
6. Find the HTML element with id `root` and render the React app there.
7. `<Provider store={store}>` makes the store available to `App` and its child components. Without it, `useDispatch` and `useSelector` cannot access the store.

## 9. Reading and updating state — `src/App.jsx`

```jsx
import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { decrement, increment } from './features/counterSlice';

const App = () => {
  const dispatch = useDispatch()
  const { count } = useSelector((store) => store.counter);

  return (
    <div>
      <h1>My Count is {count}</h1>
      <button onClick={() => dispatch(increment())}>Increment</button>
      <button onClick={() => dispatch(decrement())}>Decrement</button>
    </div>
  )
}

export default App
```

Line by line:

1. Import React. With the modern JSX transform this import may not be required, but it does not affect Redux.
2. Import `useDispatch` and `useSelector` from React Redux.
3. Import the counter action creators from the counter slice.
4. Define the `App` component.
5. `useDispatch()` gives the component the function used to send actions to the store.
6. `useSelector((store) => store.counter)` reads the counter object from the root state. `{ count }` extracts its `count` property. Here, the callback parameter named `store` is actually the **state value**, not the store API; naming it `state` would be clearer.
7. Show the selected count in the heading.
8. Clicking Increment creates an increment action and dispatches it.
9. Clicking Decrement creates a decrement action and dispatches it.
10. Export the component so `main.jsx` can render it.

When the selected counter state changes, `useSelector` notices the change and React renders the component again with the new count.

## 10. Counter flow, step by step

When the Increment button is clicked:

1. The click handler calls `increment()`.
2. RTK creates an action like `{ type: "Counter/increment" }`.
3. `dispatch(...)` sends the action to the store.
4. The store runs its registered reducers. The counter slice recognizes this action and runs its `increment` case reducer.
5. The count in the next state is one higher.
6. `useSelector` reads `state.counter` again.
7. React renders the updated count.

For the cart, the same general flow applies, but the action has data: `dispatch(addToCart(product))` creates an action with `product` as its payload. The cart reducer then decides how that payload changes cart state.

## 11. Types of state and actions in this project

### State shape

- Counter state: an object containing a number, `{ count: 0 }`.
- Cart state: an object containing `cartItems`, currently initialized to `null`.
- Root state: an object combining the slices under `counter` and `cart`.

### Actions

- **No-payload actions:** `increment()` and `decrement()` need no extra data.
- **Payload action:** `addToCart(value)` carries a value in `action.payload`.

### Reducer logic

The reducers currently shown are synchronous state calculations. For async work such as fetching data, use middleware or RTK tools such as `createAsyncThunk` or RTK Query; do not put network requests inside a reducer.

## 12. When to use Redux—and when not to

Use Redux when data is shared across multiple parts of the app and those parts need a consistent source of truth. A cart is a common example.

Use local React state for temporary data owned by one component, such as whether a single dropdown is open. Redux adds structure and a little complexity, so putting every small UI value into Redux is usually unnecessary.

## 13. Limitations and common violations

- **Do not change Redux state directly in a component.** Dispatch an action and let the reducer calculate the update.
- **Mutation-looking code is only safe inside RTK case reducers.** `state.count++` is valid in this slice, but do not use it to edit a state object outside RTK's reducer handling.
- **Reducers should not do side effects.** Keep API calls, timers, and similar work outside reducers; use an async workflow or middleware.
- **Do not dispatch during render.** Dispatch from an event handler or an appropriate effect. Dispatching while rendering can cause repeated renders.
- **Avoid non-serializable state.** Prefer plain objects, arrays, strings, numbers, booleans, and `null`. Avoid functions, DOM nodes, promises, and class instances in Redux state; they are harder to inspect and replay in DevTools.
- **Do not store duplicate derived values without a reason.** If a value can be calculated from existing state, derive it with a selector where practical.
- **Keep selectors focused.** Select the data a component needs. Selecting all root state can cause unnecessary rerenders.
- **An empty reducer does nothing.** `removeFromCart` currently has no implementation, so its action cannot remove anything.
- **The current cart update replaces data.** `addToCart` assigns the payload directly; it does not add one product to a cart array.
- **Redux does not automatically persist data.** This store is in memory; a page refresh resets it unless persistence or a backend is added.
- **Use the correct state key.** Read `state.counter` and `state.cart`, because those are the keys configured in `store.jsx`.

## 14. Redux DevTools

`configureStore` enables Redux DevTools integration in development by default. After clicking a counter button, DevTools should show an action such as `Counter/increment` and a changed value under `counter.count`.

If an action appears but the state does not change, check that the corresponding case reducer actually updates state. For example, `removeFromCart` currently does not.

## 15. Quick recap

- A **slice** groups one feature's state, reducer logic, and actions.
- The **store** combines slice reducers and holds the root state.
- **Actions** describe what happened; **dispatch** sends them to the store.
- A **reducer** calculates the next state for an action.
- **Provider** connects React to the store.
- **useSelector** reads state and keeps the component updated.
- The counter is fully connected to the UI; the cart slice exists, but its remove action and UI usage are not implemented.