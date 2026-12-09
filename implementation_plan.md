# Implementation Plan - ExamsPilot UI Redesign

This plan outlines the steps to redesign and polish the ExamsPilot website UI, ensuring consistency, premium aesthetics, and responsiveness.

## 1. Global Branding Update
- [ ] Replace all occurrences of "CertsMatrix" with "ExamsPilot".
- [ ] Update metadata in `app/layout.tsx`.
- [ ] Update content in `components/main/footer.tsx`, `navbar.tsx`, and all other files.

## 2. Design System & Color Scheme
- [ ] Update `app/globals.css` with the new color palette.
- [ ] Define standard Tailwind classes or CSS variables for:
    - Primary Green: `#64C91F`
    - Bright Logo Accent: `#79D313`
    - Dark Green Hover: `#3F8F12`
    - Deep Green: `#256B0A`
    - Soft Green Background: `#F5FFF0`
    - Light Green Background: `#EAFBE3`
    - Green Border: `#D8F5C8`

## 3. UI Redesign & Consistency
- [ ] **Container**: Apply `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` to all main sections.
- [ ] **Buttons**: Create/Update button styles (Primary & Secondary) with hover effects and specific icons.
- [ ] **Spacing**: Standardize section spacing (`py-12 sm:py-16 lg:py-20`) and hero spacing.
- [ ] **Cards**: Update card designs with rounded corners, borders, and hover shadows.
- [ ] **Navbar/Footer**: Align with the main container and update styles.

## 4. Responsive Design Fixes
- [ ] Ensure no horizontal scrolling.
- [ ] Responsive grid layouts for cards.
- [ ] Responsive typography (headings, paragraphs).
- [ ] Fix mobile menu in Navbar.

## 5. Blog Page Implementation
- [ ] Create `data/blogs.ts` with static blog data.
- [ ] Create `/blog` route (listing page).
- [ ] Create `/blog/[slug]` route (detail page).
- [ ] Ensure consistency with the new design system.

## 6. GSAP Animations
- [ ] Add entry animations to Navbar, Hero, and Sections.
- [ ] Implement staggered animations for cards.
- [ ] Use `gsap.context` and cleanup with `ctx.revert()`.

## 7. Quality Assurance
- [ ] Verify all functionality works correctly.
- [ ] Check responsiveness on different screen sizes.
- [ ] Ensure perfect alignment across all pages.
- [ ] Final check for any remaining "CertsMatrix" mentions.
