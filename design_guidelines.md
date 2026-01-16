# Wishlist App Design Guidelines

## Design Approach
**Modern, 2026-feeling UI**: Clean, airy, friendly, slightly premium. Mobile-first, responsive, accessible (WCAG AA).

**Core Principle**: Neutral-first interface with primary accent color used sparingly (~5-10% of UI). Calm, uncluttered experience.

---

## Color System (Token-Based)
All colors are defined as CSS variables. Never use hardcoded colors in components.

### Light Mode
| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | #F7F7F6 | Page background |
| `--surface` | #FFFFFF | Cards, dialogs |
| `--surface-2` | #F1F1EF | Secondary surfaces |
| `--border` | #E3E3DE | All borders |
| `--text` | #121212 | Primary text |
| `--text-muted` | #5C5C5C | Secondary text |
| `--primary` | #1D4ED8 | CTAs, links, focus (use sparingly) |
| `--primary-contrast` | #FFFFFF | Text on primary |
| `--success` | #16A34A | Success states |
| `--danger` | #DC2626 | Error/destructive states |
| `--focus` | #1D4ED8 | Focus rings |

### Dark Mode
| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | #0B0F19 | Page background |
| `--surface` | #111827 | Cards, dialogs |
| `--surface-2` | #0F172A | Secondary surfaces |
| `--border` | #233047 | All borders |
| `--text` | #F3F4F6 | Primary text |
| `--text-muted` | #9CA3AF | Secondary text |
| `--primary` | #60A5FA | CTAs, links, focus |
| `--primary-contrast` | #0B0F19 | Text on primary |
| `--success` | #22C55E | Success states |
| `--danger` | #F87171 | Error/destructive states |
| `--focus` | #60A5FA | Focus rings |

### Usage Rules
- **Neutral-first**: Cards, lists, forms use neutral surfaces and borders
- **Primary accent**: Only for CTAs, links, and focus states (~5-10% of UI)
- **Primary button**: `bg-primary text-primary-foreground`
- **Secondary button**: `bg-transparent border-border text-foreground`
- **Inputs**: `bg-card border-border`, focus ring uses `--focus`
- **WCAG AA contrast**: Ensure 4.5:1 for text, 3:1 for large text
- **44px tap targets**: Minimum touch target size for accessibility

---

## Typography
**Primary Font**: Poppins via Google Fonts (weights: 400, 500, 600, 700 only)

### Type Scale
- **H1**: 2rem (32px), weight 700, line-height 1.2, letter-spacing -0.02em
- **H2**: 1.5rem (24px), weight 600, line-height 1.2, letter-spacing -0.02em  
- **H3**: 1.25rem (20px), weight 600, line-height 1.2, letter-spacing -0.02em
- **H4**: 1.125rem (18px), weight 500, line-height 1.2, letter-spacing -0.02em
- **Body**: 1rem (16px), weight 400, line-height 1.6
- **Small/Captions**: 0.875rem (14px), weight 400, line-height 1.5

### Rules
- Minimum font size: 14px (except for rare captions)
- Headings use tight line height (1.2) and slight negative letter-spacing (-0.02em)
- Body text uses Poppins at 16px base with relaxed line-height (1.6)
- Buttons use Poppins 500 with subtle letter-spacing (0.01em) and sentence case
- Weight hierarchy: 400 (body) → 500 (buttons, emphasis) → 600 (headings) → 700 (page titles)

---

## Layout System
**Spacing Units**: Use Tailwind units of 3, 4, 6, 8, 12 (p-4, mb-6, space-y-8, etc.)

**Container Structure**:
- Mobile: px-4 py-6
- Desktop: max-w-4xl mx-auto px-8 py-12
- Card padding: p-4 on mobile, p-6 on desktop

**Vertical Rhythm**: Consistent spacing between sections using space-y-6 for mobile, space-y-8 for desktop

---

## Component Library

### Navigation
- **Authenticated Header**: Simple top bar with logo/title left, user menu right (h-16, sticky top-0)
- **Public View Header**: Minimal with "View Your Own Wishlist" CTA
- **Mobile Menu**: Slide-in drawer for user settings

### Cards & Lists
- **Wishlist Item Card**: Elevated card with subtle shadow (shadow-sm), rounded-lg, border, divided into sections:
  - Item header (name, category badge)
  - Details area (link, notes, sustainability badge)
  - Action footer (edit/delete for owner, purchase button for viewers)
- **List Layout**: Single column on mobile, single column on desktop (items are detailed)
- **Empty States**: Centered icon + text with prominent CTA

### Forms
- **Input Fields**: Full-width with border, rounded-md, p-3, focus:ring-2 pattern
- **Labels**: text-sm font-medium mb-2 above inputs
- **Dropdowns**: Native select styling enhanced with chevron icon
- **Toggles**: Switch component for "Must be new?" (w-11 h-6 rounded-full)
- **Text Areas**: min-h-24 for notes field
- **Button Groups**: flex gap-3 for multiple actions

### Buttons
- **Primary CTA**: px-6 py-3, rounded-lg, font-medium, full-width on mobile
- **Secondary**: Same size with border variant
- **Icon Buttons**: p-2 rounded-md for edit/delete actions
- **Link Style**: Underline on hover for low-emphasis actions

### Badges & Tags
- **Category Badges**: Inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
  - Product: subtle treatment
  - Experience: distinct treatment
  - Second-hand: eco-focused treatment
- **Status Indicators**: "Fulfilled" badge on purchased items

### Sustainability Insights
- **Card Component**: Collapsible section within item card
- **Icon**: Leaf or eco icon prefix
- **Impact Level**: Badge showing Low/Medium/High
- **AI Explanation**: text-sm in relaxed reading format (max-w-prose)
- **Alternatives**: Bulleted list if suggested, each with "Find second-hand" link

### Modals & Overlays
- **Purchase Confirmation**: Centered modal (max-w-md) with radio buttons for gifting method
- **Share Dialog**: Copy link input with one-click copy button
- **Item Form**: Full-screen on mobile, modal on desktop

### Data Display
- **Empty Wishlist**: Centered illustration/icon + heading + description + CTA
- **Loading States**: Skeleton screens matching card structure
- **Error States**: Inline error messages (text-sm with alert icon)

---

## Special Interactions
- **Share Link Generation**: Prominent "Share Wishlist" button generating shareable URL
- **Purchase Flow**: Two-step (click "Mark Purchased" → select gifting method → confirm)
- **Second-Hand Discovery**: External link buttons with icon indicating new tab
- **Item Visibility**: Smooth fade out when item marked purchased (CSS transition)

---

## Accessibility
- Focus states on all interactive elements (ring-2 ring-offset-2)
- Aria labels for icon-only buttons
- Form validation with clear error messages below inputs
- Sufficient touch targets (min-h-12) on mobile

---

## Responsive Behavior
- **Mobile-first**: All components default to mobile layout
- **Breakpoint**: md: (768px) for tablet/desktop enhancements
- **Desktop Improvements**: Wider containers, side-by-side form layouts, hover states

---

## Icons
**Library**: Lucide React (consistent stroke style)

### Icon Rules
- **Default size**: 20-24px (h-5 w-5 or h-6 w-6 in Tailwind)
- **Stroke width**: 1.5-2 (use strokeWidth={1.75} for consistency)
- **Usage**: Navigation and actions only - avoid decorative icons
- **Labels**: Always pair unclear icons with text labels for accessibility

### Common Icons
- Plus (add item), Pencil (edit), Trash2 (delete)
- Share2 (share link), Gift (purchase), Leaf (sustainability)
- ExternalLink (external links), ArrowLeft (back navigation)
- ChevronRight (navigation affordance), Check (selection)