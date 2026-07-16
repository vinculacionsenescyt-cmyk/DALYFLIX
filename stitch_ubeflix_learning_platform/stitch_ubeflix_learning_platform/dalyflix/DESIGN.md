---
name: DALYFLIX
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c3c5d9'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8d90a2'
  outline-variant: '#434656'
  surface-tint: '#b7c4ff'
  primary: '#b7c4ff'
  on-primary: '#002682'
  primary-container: '#0052ff'
  on-primary-container: '#dfe3ff'
  inverse-primary: '#004ced'
  secondary: '#fff9ef'
  on-secondary: '#3a3000'
  secondary-container: '#ffdb3c'
  on-secondary-container: '#725f00'
  tertiary: '#c8c6c5'
  on-tertiary: '#303030'
  tertiary-container: '#676666'
  on-tertiary-container: '#e7e5e4'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b7c4ff'
  on-primary-fixed: '#001452'
  on-primary-fixed-variant: '#0038b6'
  secondary-fixed: '#ffe16d'
  secondary-fixed-dim: '#e9c400'
  on-secondary-fixed: '#221b00'
  on-secondary-fixed-variant: '#544600'
  tertiary-fixed: '#e5e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1b1b1c'
  on-tertiary-fixed-variant: '#474746'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  display-lg:
    fontFamily: Bebas Neue
    fontSize: 72px
    fontWeight: '400'
    lineHeight: 72px
    letterSpacing: 0.02em
  headline-lg:
    fontFamily: Bebas Neue
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 48px
    letterSpacing: 0.02em
  headline-lg-mobile:
    fontFamily: Bebas Neue
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 32px
    letterSpacing: 0.02em
  headline-md:
    fontFamily: Bebas Neue
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 32px
    letterSpacing: 0.03em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-desktop: 60px
  margin-mobile: 20px
  container-max: 1440px
---

## Brand & Style
The brand personality is high-energy, authoritative, and cinematic. It targets learners who value premium production quality and a "binge-worthy" educational experience. The design system leverages a **High-Contrast / Modern** style, borrowing the immersive depth of streaming platforms but injecting the professional reliability of a modern SaaS tool.

The aesthetic is dominated by a dark canvas that allows content—primarily high-fidelity video thumbnails—to pop. It moves away from traditional academic stiffness toward a dynamic, entertainment-first interface that evokes focus, excitement, and prestige.

## Colors
The palette is built on a "Midnight Canvas" strategy. 

*   **Primary (Electric Blue):** Used for primary calls to action, active states, and brand-defining moments. It replaces the traditional red to signal a more professional, tech-forward learning environment.
*   **Secondary (Energizing Yellow):** Reserved for "Top Choice" badges, progress bars, and achievement markers. It provides a sharp, high-contrast counterpoint to the blue, ensuring critical information is never missed.
*   **Surface (Cinematic Black):** The base layer (#141414) creates an infinite-depth feel, reducing eye strain during long-form learning sessions.
*   **Neutrals:** Grays are cool-toned to maintain harmony with the Electric Blue primary color.

## Typography
Typography creates a clear hierarchy between "Entertainment" and "Information." 

**Bebas Neue** is used for all display and headline roles. Its tall, condensed forms evoke movie posters and title sequences. It should always be used with slight tracking (letter spacing) to enhance readability at large sizes.

**Inter** serves as the functional workhorse. It provides a clean, neutral contrast to the aggressive headlines, ensuring that course descriptions, lesson notes, and UI labels remain highly legible against dark backgrounds. Use "Medium" or "SemiBold" weights for labels to maintain visibility against the high-contrast palette.

## Layout & Spacing
The design system utilizes a **Fluid Grid** with generous horizontal margins to mimic a theatrical wide-screen experience.

*   **Desktop:** 12-column grid with 60px outer margins. Content is organized in "horizontal shelves" (carousels) that allow for infinite scrolling.
*   **Mobile:** 4-column grid with 20px outer margins. Content stacks vertically, but maintains horizontal "Peek-ahead" carousels for course browsing.
*   **Spacing Rhythm:** A strict 4px base unit. Component padding should favor vertical breathing room to keep the UI from feeling cluttered. Gutters are kept wide (24px) to separate high-impact visuals.

## Elevation & Depth
This design system uses **Tonal Layers** combined with **Ambient Shadows** to create a sense of physical stacking.

1.  **Base (Level 0):** The deep #141414 surface.
2.  **Cards/Containers (Level 1):** Subtle elevation using a lighter fill (#1F1F1F). No borders are used here; depth is created by the tonal shift.
3.  **Hover States (Level 2):** When a user hovers over a course card, it scales up (1.05x) and gains an ambient shadow—20px blur, 0.4 opacity, tinted with the Primary Blue.
4.  **Overlays:** Modals and menus use a backdrop blur (20px) with a 70% opacity version of the base color to maintain context of the underlying content.

## Shapes
The shape language is **Soft (0.25rem)**. While the aesthetic is modern and energetic, sharp corners are avoided to keep the interface approachable. 

*   **Small Elements:** Checkboxes, tags, and small buttons use the base 4px (0.25rem) radius.
*   **Featured Cards:** Large hero banners and video thumbnails use `rounded-lg` (8px) to soften the large visual blocks.
*   **Interactive Inputs:** Follow the 4px standard to maintain a crisp, professional appearance.

## Components
*   **Buttons:** Primary buttons are solid Electric Blue with white Inter SemiBold text. Secondary buttons are ghost-style with a 1px white border. 
*   **Progress Indicators:** Horizontal bars using the Secondary Yellow to show course completion. The background of the bar should be a low-opacity white to remain visible on black.
*   **Top Choice Badge:** A small, rectangular tag with a Secondary Yellow background and black uppercase text (Bebas Neue) placed in the top-left corner of thumbnails.
*   **Input Fields:** Darker than the background (#0A0A0A) with a 1px border that turns Electric Blue on focus.
*   **Course Cards:** High-aspect-ratio (16:9) imagery. Titles appear below the image in Inter Bold, while metadata (duration, level) appears in Inter Regular at a smaller scale.
*   **Navigation:** A persistent top-bar with a linear-gradient background (Black to Transparent) to ensure links are legible over varying video content.