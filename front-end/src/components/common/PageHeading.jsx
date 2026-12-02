export default function PageHeading({ eyebrow, title, description }) {
    return (
        <header className="site-page-heading">
            {eyebrow && <span className="site-eyebrow">{eyebrow}</span>}
            <h1 className="site-page-heading__title">{title}</h1>
            {description && <p className="site-page-heading__description">{description}</p>}
        </header>
    )
}
