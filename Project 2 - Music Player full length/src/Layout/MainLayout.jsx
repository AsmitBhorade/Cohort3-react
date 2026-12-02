import React from 'react'
import { Outlet } from 'react-router'
import Navbar from '../components/Navbar'

const MainLayout = () => {
  return (
    <div>
      main
      <Navbar/>
      <Outlet/>
    </div>
  )
}

export default MainLayout
