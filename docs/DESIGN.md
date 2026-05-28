---
name: NeuroMood Design System
colors:
  surface: '#fff8f6'
  surface-dim: '#ead6d1'
  surface-bright: '#fff8f6'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fff0ed'
  surface-container: '#ffe9e5'
  surface-container-high: '#f9e4df'
  surface-container-highest: '#f3ded9'
  on-surface: '#241917'
  on-surface-variant: '#57423d'
  inverse-surface: '#3a2e2b'
  inverse-on-surface: '#ffede9'
  outline: '#8a716c'
  outline-variant: '#dec0b9'
  surface-tint: '#a33d26'
  primary: '#a33d26'
  on-primary: '#ffffff'
  primary-container: '#ec7357'
  on-primary-container: '#610f00'
  inverse-primary: '#ffb4a3'
  secondary: '#4d6269'
  on-secondary: '#ffffff'
  secondary-container: '#cde3ec'
  on-secondary-container: '#51666e'
  tertiary: '#006a61'
  on-tertiary: '#ffffff'
  tertiary-container: '#00a99a'
  on-tertiary-container: '#003630'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad2'
  primary-fixed-dim: '#ffb4a3'
  on-primary-fixed: '#3d0600'
  on-primary-fixed-variant: '#832611'
  secondary-fixed: '#d0e6ef'
  secondary-fixed-dim: '#b4cad3'
  on-secondary-fixed: '#091e25'
  on-secondary-fixed-variant: '#364a51'
  tertiary-fixed: '#78f7e6'
  tertiary-fixed-dim: '#59daca'
  on-tertiary-fixed: '#00201c'
  on-tertiary-fixed-variant: '#005048'
  background: '#fff8f6'
  on-background: '#241917'
  surface-variant: '#f3ded9'
  background-main: '#FEFFFE'
  text-primary: '#27213C'
  text-secondary: rgba(39, 33, 60, 0.8)
  text-muted: rgba(39, 33, 60, 0.6)
  success-growth: '#56876D'
  accent-dark: '#27213C'
  border-subtle: '#C0D6DF'
typography:
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-base:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '300'
    lineHeight: '1.4'
    letterSpacing: 0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '600'
    lineHeight: '1.2'
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  base: 8px
  container-padding-mobile: 16px
  container-padding-desktop: 32px
  gutter: 24px
  stack-sm: 12px
  stack-md: 24px
  stack-lg: 48px
---

# Design Specification: NeuroMood

## 1. Project Overview
* [cite_start]**Project Name:** NeuroMood [cite: 4, 5]
* [cite_start]**Primary Goal:** To help users track moods, identify emotional triggers, and receive Al-powered wellness[cite: 7].
* [cite_start]**Target Audience:** Students, individuals, schools, clinics, and organizations interested in mental wellness[cite: 16].

---

## 2. Global Design System

### 2.1. Typography
* **Primary Font Family:** `Poppins`, sans-serif
* **Characteristics:** Friendly, clean, geometric, and modern. 
* **Hierarchy:**
  * **H1 (Page Titles):** Poppins SemiBold, 32px, Color: `--text-primary`
  * **H2 (Section Headers):** Poppins Medium, 24px, Color: `--text-primary`
  * **Body Text:** Poppins Regular, 16px, Color: `--text-secondary`
  * **Small/Caption:** Poppins Light, 12px, Color: `--text-muted`

### 2.2. Color Palette & Functional Mapping
* **Background (`#FEFFFE`):** Pure/Off-White. Used for the main application background to provide a clean, calming canvas.
* **Primary Text & Dark Accents (`#27213C`):** Deep Purple/Navy. Used for headings, primary body text, and dark mode toggles. High contrast for excellent readability.
* **Primary Action (`#EC7357`):** Coral/Orange. Used for primary Call-to-Action (CTA) buttons (e.g., "Log Mood", "Sign Up"), active states, and alert notifications.
* **Secondary Base (`#C0D6DF`):** Light Blue/Grey. Used for card backgrounds, secondary buttons, borders, and input field backgrounds.
* **Success & Growth (`#56876D`):** Muted Green. Used for positive trends in analytics, success messages, and wellness recommendations.

### 2.3. UI Components (General)
* **Buttons:** Fully rounded (pill shape) to maintain a soft, non-intimidating look. Hover states should slightly darken the base color.
* **Cards:** 12px border radius, subtle drop shadow (`box-shadow: 0 4px 6px rgba(39, 33, 60, 0.1)`), background color `#FEFFFE` or `#C0D6DF`.
* **Inputs:** 8px border radius, 1px solid border matching the secondary base (`#C0D6DF`), Poppins regular text.

---

## 3. Frontend User Experience (Views)

### 3.1. Authentication View
* [cite_start]**Feature:** Users can create an account and log in securely[cite: 9].
* **Layout:** Centered card on a `#C0D6DF` background.
* [cite_start]**Elements:** Input fields for user name and account details[cite: 13], "Login" / "Sign Up" CTA buttons (`#EC7357`).

### 3.2. Mood Logger View
* [cite_start]**Feature:** Users can record moods using emojis, sliders, or text[cite: 9].
* **Layout:** Clean, focused, single-column form to avoid cognitive overload.
* **Elements:**
  * **Emoji Grid:** Large, tappable emoji icons for quick emotional selection.
  * **Intensity Slider:** Styled with a gradient from `#C0D6DF` to `#EC7357`.
  * [cite_start]**Text Area:** For expanding on emotional notes[cite: 13].
  * [cite_start]**Submit Button:** Triggers the backend action to save a new mood entry[cite: 11].

### 3.3. Dashboard & Analytics View
* [cite_start]**Feature:** Users can view mood analytics and personalized recommendations[cite: 9].
* **Layout:** Grid layout displaying overview cards and data visualizations.
* **Elements:**
  * [cite_start]**History List/Calendar:** Displays past mood entries and emotional notes[cite: 13]. [cite_start]Triggers the backend to retrieve mood history and analytics[cite: 11].
  * **Analytics Charts:** Line or bar charts showing mood trends over time using the `--success-green` (`#56876D`) and `--action-coral` (`#EC7357`) colors.
  * [cite_start]**AI Wellness Cards:** Dedicated UI cards highlighting AI-based mood recommendations [cite: 11] [cite_start]drawn from the analytics and recommendation history[cite: 13].

---

## 4. Technical Integration Notes for Stitch
* [cite_start]Ensure the frontend forms map perfectly to the required backend data structures: user name, account details, mood entries, emotional notes, and analytics/recommendation history[cite: 13].
* [cite_start]Implement loading skeletons (using `#C0D6DF`) when the system is fetching mood history or generating AI recommendations[cite: 11].