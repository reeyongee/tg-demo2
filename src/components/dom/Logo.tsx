export default function Logo({ fill = 'currentColor', className = '' }: { fill?: string, className?: string }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 427 569"
            className={className}
        >
            <title>TG Entertainment</title>
            <path
                fill={fill}
                d="M103.319 569C261.884 569 427 441.625 427 284.5S261.884 0 103.319 0H2a2 2 0 00-2 2v208.378a100 100 0 0022.513 63.211l30.886 37.862a100 100 0 0122.512 63.211V567a2 2 0 002 2h25.408z"
            />
        </svg>
    )
}
