
import React, { useEffect, useState } from 'react';
import { useColorMode, useThemeUI, Button, Box, Label, Input, Flex, Heading, Text, Slider } from 'theme-ui';

interface ThemeCustomizerProps {
  onClose?: () => void;
}

// Helper function to convert HEX to HSL string (format: "H S% L%")
const hexToHSL = (hex: string): string => {
  hex = hex.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  const cmin = Math.min(r, g, b);
  const cmax = Math.max(r, g, b);
  const delta = cmax - cmin;
  
  let h = 0;
  if (delta !== 0) {
    if (cmax === r) {
      h = ((g - b) / delta) % 6;
    } else if (cmax === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  
  const l = (cmax + cmin) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  
  const sPercent = Math.round(s * 100);
  const lPercent = Math.round(l * 100);
  
  return `${h} ${sPercent}% ${lPercent}%`;
};

const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ onClose }) => {
  const [colorMode, setColorMode] = useColorMode();
  const { theme, setTheme } = useThemeUI();
  const [primaryColor, setPrimaryColor] = useState('#738cff');
  const [borderRadius, setBorderRadius] = useState<number>(0.65);
  const [themeVariant, setThemeVariant] = useState<'vibrant' | 'professional' | 'tint'>('vibrant');

  // Load saved settings on mount
  useEffect(() => {
    const savedPrimary = localStorage.getItem('primaryColor');
    const savedRadius = localStorage.getItem('borderRadius');
    const savedVariant = localStorage.getItem('themeVariant') as 'vibrant' | 'professional' | 'tint' | null;

    if (savedPrimary) setPrimaryColor(savedPrimary);
    if (savedRadius) setBorderRadius(parseFloat(savedRadius));
    if (savedVariant) setThemeVariant(savedVariant);
  }, []);

  // Apply theme: update DOM CSS variables and save settings
  const applyTheme = (
    mode: 'light' | 'dark', 
    primary: string,
    radius: number,
    variant: 'vibrant' | 'professional' | 'tint'
  ) => {
    // Set color mode
    setColorMode(mode);
    
    // Update CSS variables
    const primaryHSL = hexToHSL(primary);
    document.documentElement.style.setProperty('--primary', `hsl(${primaryHSL})`);
    document.documentElement.style.setProperty('--radius', `${radius}rem`);

    // Save settings to localStorage
    localStorage.setItem('themeMode', mode);
    localStorage.setItem('primaryColor', primary);
    localStorage.setItem('borderRadius', radius.toString());
    localStorage.setItem('themeVariant', variant);

    // Log the theme config (this would normally be sent to an API or saved to a file)
    const themeConfig = {
      variant,
      primary: `hsl(${primaryHSL})`,
      appearance: mode,
      radius,
    };
    console.log('Theme config to save:', themeConfig);
  };

  const handleApplyTheme = () => {
    applyTheme(colorMode as 'light' | 'dark', primaryColor, borderRadius, themeVariant);
    alert('Theme applied successfully!');
    if (onClose) onClose();
  };

  const handleResetTheme = () => {
    localStorage.removeItem('themeMode');
    localStorage.removeItem('primaryColor');
    localStorage.removeItem('borderRadius');
    localStorage.removeItem('themeVariant');

    // Reset state to defaults
    setColorMode('light');
    setPrimaryColor('#738cff');
    setBorderRadius(0.65);
    setThemeVariant('vibrant');

    // Apply default theme
    applyTheme('light', '#738cff', 0.65, 'vibrant');
    if (onClose) onClose();
  };

  return (
    <Box 
      variant="cards.primary" 
      sx={{ 
        mb: 4,
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Flex sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Heading as="h2" sx={{ fontSize: 3 }}>Customize Your Theme</Heading>
        {onClose && (
          <Button 
            variant="text"
            sx={{ color: 'muted', '&:hover': { color: 'text' } }}
            onClick={onClose}
          >
            <i className="fas fa-times"></i>
            <span className="sr-only">Close</span>
          </Button>
        )}
      </Flex>
      
      <Box sx={{ mt: 4, mb: 4 }}>
        {/* Appearance Toggle */}
        <Box sx={{ mb: 4 }}>
          <Label sx={{ display: 'block', mb: 2, fontSize: 1, fontWeight: 'medium' }}>Appearance:</Label>
          <Flex sx={{ gap: 2 }}>
            <Button
              onClick={() => setColorMode('light')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                px: 3, 
                py: 2,
                bg: colorMode === 'light' ? 'primary' : 'muted',
                color: colorMode === 'light' ? 'white' : 'text',
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2"></path>
                <path d="M12 20v2"></path>
                <path d="M4.93 4.93l1.41 1.41"></path>
                <path d="M17.66 17.66l1.41 1.41"></path>
                <path d="M2 12h2"></path>
                <path d="M20 12h2"></path>
                <path d="M6.34 17.66l-1.41 1.41"></path>
                <path d="M19.07 4.93l-1.41 1.41"></path>
              </svg>
              Light
            </Button>
            <Button
              onClick={() => setColorMode('dark')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                px: 3, 
                py: 2,
                bg: colorMode === 'dark' ? 'primary' : 'muted',
                color: colorMode === 'dark' ? 'white' : 'text',
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
              </svg>
              Dark
            </Button>
          </Flex>
        </Box>
        
        {/* Style Variant */}
        <Box sx={{ mb: 4 }}>
          <Label sx={{ display: 'block', mb: 2, fontSize: 1, fontWeight: 'medium' }}>Style:</Label>
          <Flex sx={{ gap: 2 }}>
            <Button
              onClick={() => setThemeVariant('vibrant')}
              sx={{
                px: 3, 
                py: 2,
                bg: themeVariant === 'vibrant' ? 'primary' : 'muted',
                color: themeVariant === 'vibrant' ? 'white' : 'text',
              }}
            >
              Vibrant
            </Button>
            <Button
              onClick={() => setThemeVariant('professional')}
              sx={{
                px: 3, 
                py: 2,
                bg: themeVariant === 'professional' ? 'primary' : 'muted',
                color: themeVariant === 'professional' ? 'white' : 'text',
              }}
            >
              Professional
            </Button>
            <Button
              onClick={() => setThemeVariant('tint')}
              sx={{
                px: 3, 
                py: 2,
                bg: themeVariant === 'tint' ? 'primary' : 'muted',
                color: themeVariant === 'tint' ? 'white' : 'text',
              }}
            >
              Tint
            </Button>
          </Flex>
        </Box>
        
        {/* Primary Color Picker */}
        <Box sx={{ mb: 4 }}>
          <Label htmlFor="primaryColor" sx={{ display: 'block', mb: 2, fontSize: 1, fontWeight: 'medium' }}>
            Primary Color:
          </Label>
          <Flex sx={{ alignItems: 'center' }}>
            <Input 
              type="color" 
              id="primaryColor" 
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              sx={{ 
                width: '48px', 
                height: '40px', 
                p: 0,
                cursor: 'pointer', 
                border: '1px solid',
                borderColor: 'border',
              }}
            />
            <Text sx={{ ml: 2, fontSize: 1, color: 'muted' }}>{primaryColor}</Text>
          </Flex>
          <Flex sx={{ mt: 2, gap: 2 }}>
            <Box 
              as="button"
              onClick={() => setPrimaryColor('#738cff')} 
              sx={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                bg: '#738cff',
                border: '1px solid',
                borderColor: 'gray.300',
                cursor: 'pointer',
              }}
              title="Blue"
            />
            <Box 
              as="button"
              onClick={() => setPrimaryColor('#ff5757')} 
              sx={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                bg: '#ff5757',
                border: '1px solid',
                borderColor: 'gray.300',
                cursor: 'pointer',
              }}
              title="Red"
            />
            <Box 
              as="button"
              onClick={() => setPrimaryColor('#00c853')} 
              sx={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                bg: '#00c853',
                border: '1px solid',
                borderColor: 'gray.300',
                cursor: 'pointer',
              }}
              title="Green"
            />
            <Box 
              as="button"
              onClick={() => setPrimaryColor('#ffab40')} 
              sx={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                bg: '#ffab40',
                border: '1px solid',
                borderColor: 'gray.300',
                cursor: 'pointer',
              }}
              title="Orange"
            />
            <Box 
              as="button"
              onClick={() => setPrimaryColor('#9c27b0')} 
              sx={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                bg: '#9c27b0',
                border: '1px solid',
                borderColor: 'gray.300',
                cursor: 'pointer',
              }}
              title="Purple"
            />
          </Flex>
        </Box>
        
        {/* Border Radius Slider */}
        <Box sx={{ mb: 4 }}>
          <Label htmlFor="borderRadius" sx={{ display: 'block', mb: 2, fontSize: 1, fontWeight: 'medium' }}>
            Border Radius: {borderRadius.toFixed(2)}rem
          </Label>
          <Slider
            id="borderRadius"
            min={0}
            max={2}
            step={0.05}
            value={borderRadius}
            onChange={(e) => setBorderRadius(parseFloat(e.target.value))}
            sx={{ width: '100%' }}
          />
          <Flex sx={{ justifyContent: 'space-between', fontSize: 0, color: 'muted', mt: 1 }}>
            <Text>Square</Text>
            <Text>Rounded</Text>
            <Text>Pill</Text>
          </Flex>
        </Box>
        
        {/* Preview Card */}
        <Box sx={{ p: 3, border: '1px solid', borderColor: 'border', borderRadius: 'default', bg: 'background', mb: 4 }}>
          <Text sx={{ fontSize: 1, fontWeight: 'medium', mb: 2 }}>Preview:</Text>
          <Flex sx={{ gap: 3 }}>
            <Box 
              sx={{
                p: 3,
                bg: primaryColor,
                color: '#ffffff',
                borderRadius: `${borderRadius}rem`,
              }}
            >
              Primary Button
            </Box>
            <Box 
              sx={{
                p: 3,
                bg: 'muted',
                color: 'text',
                borderRadius: `${borderRadius}rem`,
              }}
            >
              Secondary
            </Box>
          </Flex>
        </Box>
        
        {/* Action Buttons */}
        <Flex sx={{ gap: 3, mt: 4 }}>
          <Button 
            onClick={handleApplyTheme}
            sx={{
              px: 3,
              py: 2,
              bg: 'primary',
              color: 'white',
              '&:hover': { bg: 'primaryHover' },
              transition: 'background-color 0.2s',
            }}
          >
            Apply Theme
          </Button>
          <Button 
            onClick={handleResetTheme}
            sx={{
              px: 3,
              py: 2,
              bg: 'secondary',
              color: 'white',
              '&:hover': { bg: 'secondaryHover' },
              transition: 'background-color 0.2s',
            }}
          >
            Reset Theme
          </Button>
        </Flex>
      </Box>
    </Box>
  );
};

export default ThemeCustomizer;
