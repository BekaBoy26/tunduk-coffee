import type { Config } from 'tailwindcss';
const config: Config = { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}', './src/components/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { cream: '#FAF3E8', ink: '#35271F', coffee: '#4A2F22', caramel: '#C98A4B', sage: '#6B7F5E' } } }, plugins: [] };
export default config;
