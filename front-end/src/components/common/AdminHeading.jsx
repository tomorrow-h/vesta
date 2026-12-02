export default function AdminHeading({ title, description, children }) {
    return (
        <header className="site-admin-heading">
            <div>
                <h1 className="site-admin-heading__title">{title}</h1>
                {description && <p className="site-admin-heading__description">{description}</p>}
            </div>
            {children && <div className="site-admin-heading__actions">{children}</div>}
        </header>
    )
}
