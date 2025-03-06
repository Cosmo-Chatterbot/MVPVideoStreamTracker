
import { Theme } from 'theme-ui';

// Base theme with shared properties
const baseTheme = {
  fonts: {
    body: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
    heading: 'inherit',
    monospace: 'Menlo, monospace',
  },
  fontSizes: [12, 14, 16, 20, 24, 32, 48, 64, 72],
  fontWeights: {
    body: 400,
    heading: 700,
    bold: 700,
  },
  lineHeights: {
    body: 1.5,
    heading: 1.125,
  },
  space: [0, 4, 8, 16, 32, 64, 128, 256, 512],
  radii: {
    none: '0',
    sm: '0.125rem',
    default: 'var(--radius)',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
    '2xl': '1rem',
    '3xl': '1.5rem',
    full: '9999px',
  },
  sizes: {
    container: 1200,
  },
  text: {
    default: {
      color: 'text',
      fontSize: 2,
    },
    heading: {
      fontFamily: 'heading',
      lineHeight: 'heading',
      fontWeight: 'heading',
      color: 'text',
    },
  },
  buttons: {
    primary: {
      color: 'background',
      bg: 'primary',
      borderRadius: 'default',
      '&:hover': {
        bg: 'primaryHover',
      },
    },
    secondary: {
      color: 'background',
      bg: 'secondary',
      borderRadius: 'default',
      '&:hover': {
        bg: 'secondaryHover',
      },
    },
  },
  cards: {
    primary: {
      padding: 3,
      borderRadius: 'default',
      backgroundColor: 'card',
      borderColor: 'border',
      borderWidth: '1px',
      borderStyle: 'solid',
    },
  },
};

// Light mode colors
const lightColors = {
  text: 'hsl(var(--foreground))',
  background: 'hsl(var(--background))',
  primary: 'hsl(var(--primary))',
  primaryHover: 'hsl(var(--primary) / 0.9)',
  secondary: 'hsl(var(--secondary))',
  secondaryHover: 'hsl(var(--secondary) / 0.9)',
  accent: 'hsl(var(--accent))',
  muted: 'hsl(var(--muted))',
  card: 'hsl(var(--card))',
  border: 'hsl(var(--border))',
};

// Dark mode colors
const darkColors = {
  text: 'hsl(var(--foreground))',
  background: 'hsl(var(--background))',
  primary: 'hsl(var(--primary))',
  primaryHover: 'hsl(var(--primary) / 0.9)',
  secondary: 'hsl(var(--secondary))',
  secondaryHover: 'hsl(var(--secondary) / 0.9)',
  accent: 'hsl(var(--accent))',
  muted: 'hsl(var(--muted))',
  card: 'hsl(var(--card))',
  border: 'hsl(var(--border))',
};

// Complete theme with color modes
const theme: Theme = {
  ...baseTheme,
  colors: {
    ...lightColors,
    modes: {
      dark: darkColors,
    },
  },
  styles: {
    root: {
      fontFamily: 'body',
      lineHeight: 'body',
      fontWeight: 'body',
      color: 'text',
      bg: 'background',
    },
  },
};

export default theme;
