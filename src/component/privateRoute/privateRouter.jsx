import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'

const PrivateRouter = () => {

    const token = useSelector((state) => state?.login?.login?.token)

    if(!token) return <Navigate to="/auth/sign-in"  replace/>

  return (
    <Outlet />
  )
}

export default PrivateRouter