import { ThemeProvider } from 'styled-components';
import { theme } from './styles/theme';
import { GlobalStyles } from './styles/GlobalStyles';
import { NostrProvider } from './context/NostrContext';
import { Dashboard } from './components/layout/Dashboard';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <NostrProvider>
        <Dashboard />
      </NostrProvider>
    </ThemeProvider>
  );
}
