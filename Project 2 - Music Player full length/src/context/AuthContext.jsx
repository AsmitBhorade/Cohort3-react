import React, { createContext } from 'react'

export const auth = createContext()

const AuthContext = ({children}) => {
  return (
    <auth.Provider>
        {children} 
    </auth.Provider>
  )
}

export default AuthContext
