import { NostrProvider } from './context/NostrContext';
import { Dashboard } from './components/layout/Dashboard';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <NostrProvider>
        <Dashboard />
      </NostrProvider>
    </ThemeProvider>
  );
}
