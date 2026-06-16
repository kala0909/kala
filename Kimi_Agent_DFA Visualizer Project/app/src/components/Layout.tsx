import { Outlet } from 'react-router-dom';
import NavigationBar from './NavigationBar';

export default function Layout() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-background)' }}>
      <NavigationBar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
