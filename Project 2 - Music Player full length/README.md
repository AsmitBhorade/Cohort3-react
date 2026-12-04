# Music Player App

A React + Vite music app scaffold. The current focus is registration and shared authentication state. Login, Home, Favorites, and Navbar are still placeholders.

## Build flow from scratch

1. **Create the React app with Vite.**  
   Vite serves the app and provides the development server and build scripts. React renders the UI.

2. **Add the app entry point in `src/main.jsx`.**  
   `main.jsx` finds the root element in `index.html`, imports the global CSS, and renders the app. It wraps `AppRoutes` in the auth provider so route components can access shared user state.

3. **Create shared auth state in `src/context/AuthContext.jsx`.**  
   The context holds:
   - `registeredUsers` — an array of registered user records.
   - `loggedInUser` — the current user, or `null` when no one is logged in.

   Both are initialized from Local Storage and exposed through the provider. The context is named `auth` (lowercase); imports must use that exact name.

4. **Set up routes in `src/router/AppRoutes.jsx`.**  
   The router separates authentication pages from the main app pages:
   - `/` displays Login inside `AuthLayout`.
   - `/register` displays Register inside `AuthLayout`.
   - `/main` displays Home inside `MainLayout`.
   - `/main/favrouite` displays Favorites inside `MainLayout`.

   Each layout uses React Router’s `<Outlet />` to render its matching child route.

5. **Create shared layouts and page components.**  
   `AuthLayout` is the wrapper for Login and Register. `MainLayout` renders the Navbar and then the selected main page. The pages and Navbar are currently placeholders, ready for their UI and functionality to be added.

6. **Create the `useAuth` hook in `src/hooks/useAuth.jsx`.**  
   The hook connects the form and routing code to shared auth state. It:
   - Reads and updates auth values with `useContext(auth)`.
   - Uses `useForm` from React Hook Form to manage form fields and submission.
   - Uses `useNavigate` to navigate after registration.
   - Exposes `registerLogiconSubmit` for the registration form.

7. **Build the registration form in `src/pages/Register.jsx`.**  
   The form fields are registered with React Hook Form using names such as `fullname`, `username`, `email`, and `password`. Submitting the form calls `handleSubmit(registerLogiconSubmit)`, which passes the field values to the hook.

## Registration flow

```text
User fills out Register form
        ↓
React Hook Form collects fullname, username, email, password
        ↓
handleSubmit calls registerLogiconSubmit(newUser)
        ↓
useAuth checks registeredUsers for an existing email
        ↓
If the email is new:
  append newUser to the users array
  update React context state
  save users and logged-in user to Local Storage
  navigate to /main
        ↓
AppRoutes renders MainLayout and Home
```

The users list is saved under the Local Storage key `registeredUsers`; the current user is saved under `loggedinUser`. The list must remain an array. The registration handler appends a user with array spread:

```jsx
const updatedUsers = [...users, newUser];
```

## Component connection map

```text
index.html
└── src/main.jsx
    ├── AuthProvider (from AuthContext.jsx)
    └── AppRoutes
        ├── AuthLayout
        │   ├── Login
        │   └── Register
        │       └── useAuth
        │           ├── AuthContext
        │           ├── React Hook Form
        │           └── React Router navigation
        └── MainLayout
            ├── Navbar
            ├── Home
            └── Favrouite
```

`src/App.jsx` is currently a placeholder and is not rendered by `main.jsx`; the app currently renders `AppRoutes` directly.

## Run locally

```bash
npm install
npm run dev
```

## Current limitations and next steps

- Login has no implementation yet; its callback in `useAuth` is currently empty.
- Home, Favorites, and Navbar are placeholders.
- Registration currently logs the new user in immediately.
- The Listener/Artist selection is held in Register state but is not included in the saved user record.
- Listener and Artist buttons are inside the form; set them to `type="button"` so they do not submit the form when clicked.
- Add required-field and duplicate-email feedback so invalid or already-registered submissions are clear to the user.
- Local Storage is suitable for a learning project, not production authentication. It is local to the browser and does not provide secure account storage.
```