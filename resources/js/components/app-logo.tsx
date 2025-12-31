import { useAppearance } from '@/hooks/use-appearance';

export default function AppLogo() {
    const { appearance } = useAppearance();

    // Use appearance directly (system detection disabled - defaults to light)
    const computedTheme = appearance === 'system' ? 'light' : appearance;

    // Select logo based on computed theme
    const logo =
        computedTheme === 'dark'
            ? '/images/white-logo.png'
            : '/images/logo.png';

    return <img src={logo} alt="simple-ecommerce" key={computedTheme} />;
}
