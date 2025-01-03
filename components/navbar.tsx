import React from 'react'
import { NavbarRoutes } from './navbar-routes'
import { MobileNavbar } from './mobile-navbar'

export const Navbar = () => {
    return (
        <nav className="text-white">
            <MobileNavbar />
            <NavbarRoutes />
        </nav>
    )
}
