import { Link } from 'react-router'
import './site.css'

export default function SiteButton({
    to,
    children,
    variant = 'primary',
    size = 'normal',
    className = '',
    type = 'button',
    ...props
}) {
    const classes = [
        'site-btn',
        `site-btn--${variant}`,
        `site-btn--${size}`,
        className,
    ].filter(Boolean).join(' ')

    if (to) {
        return (
            <Link to={to} className={classes} {...props}>
                {children}
            </Link>
        )
    }

    return (
        <button type={type} className={classes} {...props}>
            {children}
        </button>
    )
}
