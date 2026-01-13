# Wishlist App Design Guidelines

## Design Approach
**System-Based Approach**: Drawing from Apple Human Interface Guidelines and Material Design for a clean, utility-focused experience that prioritizes clarity and ease of use on mobile devices.

**Core Principle**: Calm, uncluttered interface that makes wishlist management and gift coordination effortless.

---

## Typography
- **Primary Font**: Inter via Google Fonts
- **Headings**: 
  - H1: text-3xl font-semibold (wishlist titles, page headers)
  - H2: text-xl font-semibold (section headers)
  - H3: text-lg font-medium (item names, card titles)
- **Body**: text-base font-normal (descriptions, notes)
- **Small**: text-sm (metadata, helper text, sustainability insights)
- **Hierarchy**: Use weight variation (font-normal, font-medium, font-semibold) over size changes for mobile readability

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

## Images
No hero image needed for this utility application. Icon usage only:
- **Icons**: Heroicons via CDN
- Use outline style for most UI elements, solid for active states
- Common icons: Plus (add item), Pencil (edit), Trash (delete), Share (share link), Gift (purchase), Leaf (sustainability), External link (second-hand)