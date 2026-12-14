# Public Website Homepage Specification

**Page:** API Restaurant public homepage  
**Status:** Design concept and requirements drafted; implementation not started.

## Purpose
Explain what API Restaurant is, who it is for, how it works and how a restaurant owner can request a demo or contact API Devs.

## Primary audience
Restaurant owners, café owners, managers and food-business operators across India.

## Primary conversion
Book a Demo / Submit an Enquiry.

## Navigation
- Home
- About
- Product
- Features
- Pricing
- FAQ
- Contact
- Book a Demo

In the first implementation milestone, navigation can point to homepage sections or clearly marked future routes. Do not create broken links.

## Homepage section order
1. Optional announcement bar (hidden unless real content exists).
2. Sticky navigation.
3. Hero: "Run Your Restaurant Smarter with API Restaurant."
4. Core capability strip.
5. Problem and solution.
6. Feature overview.
7. How it works.
8. Platform experience showcase.
9. Who it is for.
10. Why API Restaurant.
11. Pricing introduction without invented prices.
12. Product vision in place of fake testimonials.
13. FAQ accordion.
14. Final call to action.
15. Enquiry form.
16. Footer.

## Hero content direction
Headline: "Run Your Restaurant Smarter with API Restaurant."

Description:
"Manage orders, menus, tables, kitchen operations and billing — all through one connected restaurant management platform."

Primary CTA: "Book a Demo"  
Secondary CTA: "Explore Features"

## Enquiry form fields
- Full name
- Restaurant name
- Mobile number
- Email address
- City
- Business type
- Number of tables (optional)
- Preferred contact method
- Message/requirements

Do not invent phone numbers, email addresses or a WhatsApp account. Do not claim a form was delivered until backend integration confirms it.

## Visual direction
Use the working palette in `BRAND_GUIDELINES.md`. Use the supplied logo asset and the generated combined desktop/mobile reference as inspiration. Build a real responsive webpage, not a screenshot.

## Responsive targets
- 1440px desktop
- 1280px laptop
- 1024px tablet landscape
- 768px tablet portrait
- 390px mobile
- 360px small mobile

## Acceptance criteria
- Clear product explanation within the hero.
- CTA visible without excessive scrolling.
- Mobile navigation works.
- All section links work.
- Theme toggle works if included.
- No horizontal overflow.
- FAQ accordion works.
- Form validates input.
- Form does not fake backend delivery.
- No fabricated reviews, user counts, customer logos or pricing.
- No critical console errors.
