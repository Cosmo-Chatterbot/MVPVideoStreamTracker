import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
import React from 'react';
import { Route, Switch } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'theme-ui';
import theme from './lib/theme';
import Home from './pages/Home';
import VideoDetails from './pages/VideoDetails';

// Create a client
const queryClient = new QueryClient();

function App() {
  return (
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/video/:id" component={VideoDetails} />
          </Switch>
        </Router>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

// Helper component to get router context
function Router({children}: {children: React.ReactNode}) {
  return <>{children}</>;
}

export default App;
