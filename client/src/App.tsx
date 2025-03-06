import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Router, Switch } from 'wouter';
import { ThemeProvider } from 'theme-ui';
import theme from './lib/theme';
import VideoDetails from './pages/VideoDetails';
import Home from './pages/Home';

// Create a client
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <Router>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/video/:id" component={VideoDetails} />
          </Switch>
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;