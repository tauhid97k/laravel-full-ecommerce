import CategoryPage from './index';
import { type ComponentProps } from 'react';

type CategoryPageProps = Omit<ComponentProps<typeof CategoryPage>, 'currentPath'>;

export default function TastingsPage(props: CategoryPageProps) {
    return <CategoryPage {...props} currentPath="/tastings" />;
}
