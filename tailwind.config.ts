import type { Config } from "tailwindcss";

// Mirrors the inline tailwind.config from the Claude Design exports
// (RangeForge/tokens.html · components.html · lesson-lab.html) so the
// arbitrary-value utility classes from the mockups resolve identically.
const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: "var(--bg-base)",
          raised: "var(--bg-raised)",
          overlay: "var(--bg-overlay)",
          terminal: "var(--bg-terminal)",
          inset: "var(--bg-inset)",
        },
        border: {
          subtle: "var(--border-subtle)",
          DEFAULT: "var(--border-default)",
          strong: "var(--border-strong)",
          focus: "var(--border-focus)",
        },
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          inverse: "var(--text-inverse)",
        },
        accent: {
          primary: "var(--accent-primary)",
          "primary-dim": "var(--accent-primary-dim)",
          info: "var(--accent-info)",
          "info-dim": "var(--accent-info-dim)",
          warn: "var(--accent-warn)",
          "warn-dim": "var(--accent-warn-dim)",
          danger: "var(--accent-danger)",
          "danger-dim": "var(--accent-danger-dim)",
          mentor: "var(--accent-mentor)",
          "mentor-dim": "var(--accent-mentor-dim)",
          defense: "var(--accent-defense)",
          "defense-dim": "var(--accent-defense-dim)",
        },
        lang: {
          bash: "var(--lang-bash)",
          go: "var(--lang-go)",
          python: "var(--lang-python)",
          "python-accent": "var(--lang-python-accent)",
          csharp: "var(--lang-csharp)",
          graphql: "var(--lang-graphql)",
        },
      },
      fontFamily: {
        sans: "var(--font-sans)",
        mono: "var(--font-mono)",
      },
      borderRadius: { xs: "4px", sm: "6px", md: "10px", lg: "14px", xl: "20px" },
      boxShadow: {
        e2: "var(--e2)",
        e3: "var(--e3)",
        e4: "var(--e4)",
        "glow-primary": "var(--glow-primary)",
        "glow-info": "var(--glow-info)",
        "glow-danger": "var(--glow-danger)",
        "glow-mentor": "var(--glow-mentor)",
        "glow-defense": "var(--glow-defense)",
      },
      transitionDuration: {
        instant: "80ms",
        fast: "140ms",
        base: "220ms",
        slow: "360ms",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(.2,.8,.2,1)",
        emph: "cubic-bezier(.16,1,.3,1)",
        in: "cubic-bezier(.4,0,1,1)",
      },
    },
  },
  plugins: [],
};

export default config;
