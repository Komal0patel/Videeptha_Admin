/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    safelist: [
        { pattern: /^text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl)$/ },
        { pattern: /^tracking-(tighter|tight|normal|wide|wider|widest)$/ },
        { pattern: /^tracking-\[.*\]$/ },
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#f2f8ed',
                    100: '#e1efd6',
                    200: '#c5dfb1',
                    300: '#a1ca83',
                    400: '#7caf5b',
                    500: '#5c8d37', // Brand green
                    600: '#48712a',
                    700: '#385823',
                    800: '#2f471f',
                    900: '#293d1d',
                    950: '#14210d',
                    amber: '#f59e0b', // Brand accent
                },
            },
            fontFamily: {
                serif: ['Playfair Display', 'serif'],
                sans: ['Outfit', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
