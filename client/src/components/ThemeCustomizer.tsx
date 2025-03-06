
import React, { useEffect, useState } from 'react';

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
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  const [primaryColor, setPrimaryColor] = useState('#738cff');
  const [borderRadius, setBorderRadius] = useState<number>(0.65);
  const [themeVariant, setThemeVariant] = useState<'vibrant' | 'professional' | 'tint'>('vibrant');

  // Load saved settings on mount
  useEffect(() => {
    const currentMode = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    setThemeMode(currentMode);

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
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Convert hex primary color to HSL (for example: "hsl(205 77% 65%)")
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
    applyTheme(themeMode, primaryColor, borderRadius, themeVariant);
    alert('Theme applied successfully!');
    if (onClose) onClose();
  };

  const handleResetTheme = () => {
    localStorage.removeItem('themeMode');
    localStorage.removeItem('primaryColor');
    localStorage.removeItem('borderRadius');
    localStorage.removeItem('themeVariant');

    // Reset state to defaults
    setThemeMode('light');
    setPrimaryColor('#738cff');
    setBorderRadius(0.65);
    setThemeVariant('vibrant');

    // Apply default theme
    applyTheme('light', '#738cff', 0.65, 'vibrant');
    if (onClose) onClose();
  };

  return (
    <div className="bg-card rounded-radius shadow-md p-6 mb-6 border border-border">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Customize Your Theme</h2>
        {onClose && (
          <button 
            className="text-muted-foreground hover:text-foreground"
            onClick={onClose}
          >
            <i className="fas fa-times"></i>
            <span className="sr-only">Close</span>
          </button>
        )}
      </div>
      
      <div className="space-y-6">
        {/* Appearance Toggle */}
        <div className="form-group">
          <label className="block text-sm font-medium mb-2">Appearance:</label>
          <div className="flex space-x-2">
            <button
              onClick={() => setThemeMode('light')}
              className={`px-3 py-2 rounded-md flex items-center justify-center ${
                themeMode === 'light' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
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
            </button>
            <button
              onClick={() => setThemeMode('dark')}
              className={`px-3 py-2 rounded-md flex items-center justify-center ${
                themeMode === 'dark' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
              </svg>
              Dark
            </button>
          </div>
        </div>
        
        {/* Style Variant */}
        <div className="form-group">
          <label className="block text-sm font-medium mb-2">Style:</label>
          <div className="flex space-x-2">
            <button
              onClick={() => setThemeVariant('vibrant')}
              className={`px-3 py-2 rounded-md ${
                themeVariant === 'vibrant' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              Vibrant
            </button>
            <button
              onClick={() => setThemeVariant('professional')}
              className={`px-3 py-2 rounded-md ${
                themeVariant === 'professional' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              Professional
            </button>
            <button
              onClick={() => setThemeVariant('tint')}
              className={`px-3 py-2 rounded-md ${
                themeVariant === 'tint' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              Tint
            </button>
          </div>
        </div>
        
        {/* Primary Color Picker */}
        <div className="form-group">
          <label htmlFor="primaryColor" className="block text-sm font-medium mb-2">Primary Color:</label>
          <div className="flex items-center">
            <input 
              type="color" 
              id="primaryColor" 
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-12 h-10 rounded-md cursor-pointer border border-border"
            />
            <span className="ml-3 text-sm text-muted-foreground">{primaryColor}</span>
          </div>
          <div className="mt-2 flex space-x-2">
            <button 
              onClick={() => setPrimaryColor('#738cff')} 
              className="w-6 h-6 rounded-full bg-[#738cff] border border-gray-300"
              title="Blue"
            ></button>
            <button 
              onClick={() => setPrimaryColor('#ff5757')} 
              className="w-6 h-6 rounded-full bg-[#ff5757] border border-gray-300"
              title="Red"
            ></button>
            <button 
              onClick={() => setPrimaryColor('#00c853')} 
              className="w-6 h-6 rounded-full bg-[#00c853] border border-gray-300"
              title="Green"
            ></button>
            <button 
              onClick={() => setPrimaryColor('#ffab40')} 
              className="w-6 h-6 rounded-full bg-[#ffab40] border border-gray-300"
              title="Orange"
            ></button>
            <button 
              onClick={() => setPrimaryColor('#9c27b0')} 
              className="w-6 h-6 rounded-full bg-[#9c27b0] border border-gray-300"
              title="Purple"
            ></button>
          </div>
        </div>
        
        {/* Border Radius Slider */}
        <div className="form-group">
          <label htmlFor="borderRadius" className="block text-sm font-medium mb-2">
            Border Radius: {borderRadius.toFixed(2)}rem
          </label>
          <input 
            type="range" 
            id="borderRadius" 
            min="0" 
            max="2" 
            step="0.05" 
            value={borderRadius}
            onChange={(e) => setBorderRadius(parseFloat(e.target.value))}
            className="w-full h-2 bg-muted rounded-full appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Square</span>
            <span>Rounded</span>
            <span>Pill</span>
          </div>
        </div>
        
        {/* Preview Card */}
        <div className="p-4 border border-border rounded-md bg-background">
          <h4 className="text-sm font-medium mb-2">Preview:</h4>
          <div className="flex space-x-3">
            <div 
              className="p-3 rounded-md" 
              style={{
                backgroundColor: primaryColor,
                color: '#ffffff',
                borderRadius: `${borderRadius}rem`
              }}
            >
              Primary Button
            </div>
            <div 
              className="p-3 bg-muted text-foreground rounded-md"
              style={{ borderRadius: `${borderRadius}rem` }}
            >
              Secondary
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex space-x-3 mt-6">
          <button 
            onClick={handleApplyTheme}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition"
          >
            Apply Theme
          </button>
          <button 
            onClick={handleResetTheme}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition"
          >
            Reset Theme
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThemeCustomizer;
