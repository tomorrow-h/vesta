import { Outlet } from 'react-router'

/** Scope the website styles around public, auth and fallback routes. */
export default function CompanyLayout() {
    return (
        <div className="company-content">
            <Outlet />
        </div>
    )
}
