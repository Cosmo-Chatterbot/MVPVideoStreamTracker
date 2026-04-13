import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { X, Sun, Moon } from "lucide-react";

interface ThemeCustomizerProps {
  onClose?: () => void;
}

const hexToHSL = (hex: string): string => {
  hex = hex.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;
  const cmin = Math.min(r, g, b);
  const cmax = Math.max(r, g, b);
  const delta = cmax - cmin;

  let h = 0;
  if (delta !== 0) {
    if (cmax === r) h = ((g - b) / delta) % 6;
    else if (cmax === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;

  const l = (cmax + cmin) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

  return `${h} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

const PRESET_COLORS = [
  { hex: "#738cff", label: "Blue" },
  { hex: "#ff5757", label: "Red" },
  { hex: "#00c853", label: "Green" },
  { hex: "#ffab40", label: "Orange" },
  { hex: "#9c27b0", label: "Purple" },
  { hex: "#00bcd4", label: "Teal" },
];

type ThemeVariant = "vibrant" | "professional" | "tint";
type ThemeMode = "light" | "dark";

export default function ThemeCustomizer({ onClose }: ThemeCustomizerProps) {
  const { toast } = useToast();
  const [mode, setMode] = useState<ThemeMode>("light");
  const [primaryColor, setPrimaryColor] = useState("#738cff");
  const [borderRadius, setBorderRadius] = useState(0.65);
  const [variant, setVariant] = useState<ThemeVariant>("vibrant");

  useEffect(() => {
    const savedMode = localStorage.getItem("themeMode") as ThemeMode | null;
    const savedColor = localStorage.getItem("primaryColor");
    const savedRadius = localStorage.getItem("borderRadius");
    const savedVariant = localStorage.getItem("themeVariant") as ThemeVariant | null;

    if (savedMode) setMode(savedMode);
    if (savedColor) setPrimaryColor(savedColor);
    if (savedRadius) setBorderRadius(parseFloat(savedRadius));
    if (savedVariant) setVariant(savedVariant);
  }, []);

  const applyTheme = (m: ThemeMode, color: string, radius: number, v: ThemeVariant) => {
    const hsl = hexToHSL(color);
    document.documentElement.style.setProperty("--primary", hsl);
    document.documentElement.style.setProperty("--radius", `${radius}rem`);

    if (m === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }

    localStorage.setItem("themeMode", m);
    localStorage.setItem("primaryColor", color);
    localStorage.setItem("borderRadius", radius.toString());
    localStorage.setItem("themeVariant", v);
  };

  const handleApply = () => {
    applyTheme(mode, primaryColor, borderRadius, variant);
    toast({ title: "Theme applied", description: "Your theme preferences have been saved." });
    onClose?.();
  };

  const handleReset = () => {
    const defaults = { mode: "light" as ThemeMode, color: "#738cff", radius: 0.65, variant: "vibrant" as ThemeVariant };
    setMode(defaults.mode);
    setPrimaryColor(defaults.color);
    setBorderRadius(defaults.radius);
    setVariant(defaults.variant);
    applyTheme(defaults.mode, defaults.color, defaults.radius, defaults.variant);
    localStorage.removeItem("themeMode");
    localStorage.removeItem("primaryColor");
    localStorage.removeItem("borderRadius");
    localStorage.removeItem("themeVariant");
    toast({ title: "Theme reset", description: "Default theme restored." });
    onClose?.();
  };

  return (
    <div className="bg-card rounded-radius shadow-md p-6 mb-6 border border-border">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold">Customize Theme</h2>
        {onClose && (
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors" aria-label="Close">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="space-y-5">
        {/* Appearance */}
        <div>
          <Label className="mb-2 block">Appearance</Label>
          <div className="flex gap-2">
            <Button
              variant={mode === "light" ? "default" : "outline"}
              size="sm"
              onClick={() => setMode("light")}
              className="flex items-center gap-2"
            >
              <Sun size={14} /> Light
            </Button>
            <Button
              variant={mode === "dark" ? "default" : "outline"}
              size="sm"
              onClick={() => setMode("dark")}
              className="flex items-center gap-2"
            >
              <Moon size={14} /> Dark
            </Button>
          </div>
        </div>

        {/* Style */}
        <div>
          <Label className="mb-2 block">Style</Label>
          <div className="flex gap-2">
            {(["vibrant", "professional", "tint"] as ThemeVariant[]).map((v) => (
              <Button
                key={v}
                variant={variant === v ? "default" : "outline"}
                size="sm"
                onClick={() => setVariant(v)}
                className="capitalize"
              >
                {v}
              </Button>
            ))}
          </div>
        </div>

        {/* Primary Color */}
        <div>
          <Label className="mb-2 block">Primary Color</Label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border border-border bg-transparent p-0.5"
            />
            <span className="text-sm text-muted-foreground font-mono">{primaryColor}</span>
          </div>
          <div className="flex gap-2 mt-3">
            {PRESET_COLORS.map(({ hex, label }) => (
              <button
                key={hex}
                onClick={() => setPrimaryColor(hex)}
                title={label}
                className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${primaryColor === hex ? "border-foreground scale-110" : "border-transparent"}`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        {/* Border Radius */}
        <div>
          <Label className="mb-2 block">Border Radius: {borderRadius.toFixed(2)}rem</Label>
          <Slider
            min={0}
            max={2}
            step={0.05}
            value={[borderRadius]}
            onValueChange={([v]) => setBorderRadius(v)}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Square</span>
            <span>Rounded</span>
            <span>Pill</span>
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 border border-border rounded-radius bg-background">
          <p className="text-xs text-muted-foreground mb-3">Preview</p>
          <div className="flex gap-3 flex-wrap">
            <div
              className="px-4 py-2 text-white text-sm font-medium"
              style={{ backgroundColor: primaryColor, borderRadius: `${borderRadius}rem` }}
            >
              Primary Button
            </div>
            <div
              className="px-4 py-2 bg-secondary text-secondary-foreground text-sm font-medium"
              style={{ borderRadius: `${borderRadius}rem` }}
            >
              Secondary
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <Button onClick={handleApply} className="flex-1">Apply Theme</Button>
          <Button variant="outline" onClick={handleReset}>Reset</Button>
        </div>
      </div>
    </div>
  );
}
