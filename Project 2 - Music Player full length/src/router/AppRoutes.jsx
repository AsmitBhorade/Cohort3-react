import { createBrowserRouter, RouterProvider } from "react-router";
import React, { children } from 'react'
import MainLayout from "../Layout/MainLayout"
import Home from "../pages/Home"
import Favrouite from "../pages/Favrouite"
import AuthLayout from "../Layout/AuthLayout"
import Login from "../pages/Login"
import Register from "../pages/Register"

const AppRoutes = () => {

    const router = createBrowserRouter([

        {
            path:"/",
            element:<AuthLayout/>,
            children:[
                {
                    index:true,
                    element:<Login/>
                },
                {
                    path:"register",
                    element:<Register/>
                }
            ]
        },

        {
            path:"/main",
            element: <MainLayout/>,
            children:[
                {
                    index:true,
                    element:<Home/>
                },
                {
                    path:"favrouite",
                    element:<Favrouite/>
                },
            ],
        },
    ])

  return <RouterProvider router={router} />

}

export default AppRoutes
