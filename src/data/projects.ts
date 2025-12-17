export interface Project {
    id: number
    slug: string
    title: string
    color: string
    image: string
}

// Using picsum with different seeds to ensure each project has a DISTINCT image
// This makes the fly-in/fly-out transitions visually obvious
export const PROJECTS: Project[] = [
    {
        id: 0,
        slug: 'babylone',
        title: 'Babylone',
        color: '#E0CDC2', // Light Beige
        image: 'https://picsum.photos/seed/babylone/800/1000'
    },
    {
        id: 1,
        slug: 'voltaire',
        title: 'Voltaire',
        color: '#4A7C9B', // Blue
        image: 'https://picsum.photos/seed/voltaire/800/1000'
    },
    {
        id: 2,
        slug: 'zara',
        title: 'Zara',
        color: '#9B4A6D', // Pink/Magenta
        image: 'https://picsum.photos/seed/zara/800/1000'
    },
    {
        id: 3,
        slug: 'dior',
        title: 'Dior',
        color: '#6D9B4A', // Green
        image: 'https://picsum.photos/seed/dior/800/1000'
    },
    {
        id: 4,
        slug: 'chanel',
        title: 'Chanel',
        color: '#9B8A4A', // Gold/Yellow
        image: 'https://picsum.photos/seed/chanel/800/1000'
    },
    {
        id: 5,
        slug: 'hermes',
        title: 'Hermès',
        color: '#7A4A9B', // Purple
        image: 'https://picsum.photos/seed/hermes/800/1000'
    }
]
