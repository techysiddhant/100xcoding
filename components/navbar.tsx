import { MobileNavbar } from "./mobile-navbar"
import { NavbarRoutes } from "./navbar-routes"

export const Navbar = () => {
    return (
        <nav>
            <NavbarRoutes />
            <MobileNavbar />
        </nav>
    )
}
