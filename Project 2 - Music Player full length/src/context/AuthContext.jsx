import React, { createContext, useState } from 'react'

export const auth = createContext()

export const AuthProvider = ({children}) => {

  const [registeredUsers, setRegisteredUsers] = useState(
    JSON.parse(localStorage.getItem("registeredUsers")) || []
    );
  const [loggedInUser, setLoggedInUser] = useState(
    JSON.parse(localStorage.getItem("loggedinUser"))
    );
  

  return (
    <auth.Provider
    value={{
        registeredUsers,
        setRegisteredUsers,
        loggedInUser,
        setLoggedInUser,
      }}>
        {children} 
    </auth.Provider>
  )
}

export default AuthProvider
