import typography from "@tailwindcss/typography";
import containerQueries from "@tailwindcss/container-queries";
import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["index.html", "src/**/*.{js,ts,jsx,tsx,html,css}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        border: "oklch(var(--border))",
        input: "oklch(var(--input))",
        ring: "oklch(var(--ring) / <alpha-value>)",
        background: "oklch(var(--background))",
        foreground: "oklch(var(--foreground))",
        primary: {
          DEFAULT: "oklch(var(--primary) / <alpha-value>)",
          foreground: "oklch(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "oklch(var(--secondary) / <alpha-value>)",
          foreground: "oklch(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "oklch(var(--destructive) / <alpha-value>)",
          foreground: "oklch(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "oklch(var(--muted) / <alpha-value>)",
          foreground: "oklch(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "oklch(var(--accent) / <alpha-value>)",
          foreground: "oklch(var(--accent-foreground))",
        },
        ai: {
          DEFAULT: "oklch(var(--ai) / <alpha-value>)",
          foreground: "oklch(var(--ai-foreground))",
        },
        popover: {
          DEFAULT: "oklch(var(--popover))",
          foreground: "oklch(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "oklch(var(--card))",
          foreground: "oklch(var(--card-foreground))",
        },
        chart: {
          1: "oklch(var(--chart-1))",
          2: "oklch(var(--chart-2))",
          3: "oklch(var(--chart-3))",
          4: "oklch(var(--chart-4))",
          5: "oklch(var(--chart-5))",
        },
        sidebar: {
          DEFAULT: "oklch(var(--sidebar))",
          foreground: "oklch(var(--sidebar-foreground))",
          primary: "oklch(var(--sidebar-primary))",
          "primary-foreground": "oklch(var(--sidebar-primary-foreground))",
          accent: "oklch(var(--sidebar-accent))",
          "accent-foreground": "oklch(var(--sidebar-accent-foreground))",
          border: "oklch(var(--sidebar-border))",
          ring: "oklch(var(--sidebar-ring))",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(0,0,0,0.05)",
        sm: "0 2px 3px 0 rgba(0,0,0,0.04)",
        md: "0 4px 6px 0 rgba(0,0,0,0.06)",
        "glow-subtle":
          "0 0 8px rgba(99, 102, 241, 0.1), 0 2px 4px rgba(0,0,0,0.04)",
        "glow-primary":
          "0 0 16px rgba(99, 102, 241, 0.28), 0 0 32px rgba(99, 102, 241, 0.14)",
        "glow-accent":
          "0 0 20px rgba(168, 85, 247, 0.32), 0 0 40px rgba(168, 85, 247, 0.16)",
        "glow-theft":
          "0 0 20px rgba(220, 38, 38, 0.45), 0 0 50px rgba(220, 38, 38, 0.22)",
        "glow-theft-intense":
          "0 0 32px rgba(220, 38, 38, 0.65), 0 0 64px rgba(220, 38, 38, 0.32)",
        "glow-cyan":
          "0 0 16px rgba(6, 182, 212, 0.28), 0 0 32px rgba(6, 182, 212, 0.12)",
        "glow-ai":
          "0 0 16px rgba(168, 85, 247, 0.28), 0 0 32px rgba(168, 85, 247, 0.12)",
        "card-lift":
          "0 8px 32px rgba(99, 102, 241, 0.1), 0 2px 8px rgba(0,0,0,0.06)",
        "card-hover":
          "0 16px 48px rgba(99, 102, 241, 0.18), 0 4px 16px rgba(0,0,0,0.08)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "glow-pulse": {
          "0%, 100%": {
            boxShadow:
              "0 0 16px rgba(99,102,241,0.28), 0 0 32px rgba(99,102,241,0.14)",
          },
          "50%": {
            boxShadow:
              "0 0 28px rgba(99,102,241,0.52), 0 0 56px rgba(99,102,241,0.24)",
          },
        },
        "theft-alert": {
          "0%, 100%": {
            boxShadow:
              "0 0 20px rgba(220,38,38,0.45), 0 0 50px rgba(220,38,38,0.22)",
          },
          "50%": {
            boxShadow:
              "0 0 36px rgba(220,38,38,0.75), 0 0 72px rgba(220,38,38,0.36)",
          },
        },
        "slide-in": {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0px)", opacity: "1" },
        },
        "float-subtle": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-7px)" },
        },
        "theft-border": {
          "0%, 100%": { borderColor: "rgba(220,38,38,0.3)" },
          "50%": { borderColor: "rgba(220,38,38,0.75)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "ai-pulse": {
          "0%, 100%": {
            boxShadow:
              "0 0 12px rgba(168,85,247,0.2), 0 0 24px rgba(168,85,247,0.1)",
          },
          "50%": {
            boxShadow:
              "0 0 24px rgba(168,85,247,0.4), 0 0 48px rgba(168,85,247,0.2)",
          },
        },
        "pattern-flow": {
          "0%": { strokeDashoffset: "1000" },
          "100%": { strokeDashoffset: "0" },
        },
        "confidence-fill": {
          "from": { width: "0", opacity: "0.5" },
          "to": { width: "100%", opacity: "1" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
        "theft-alert": "theft-alert 0.6s ease-in-out infinite",
        "slide-in": "slide-in 0.35s ease-out",
        "float-subtle": "float-subtle 3s ease-in-out infinite",
        "theft-border": "theft-border 0.8s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "ai-pulse": "ai-pulse 2s ease-in-out infinite",
        "pattern-flow": "pattern-flow 3s ease-in-out infinite",
        "confidence-fill": "confidence-fill 2.5s cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [typography, containerQueries, animate],
};
