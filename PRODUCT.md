# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: homeowners** in Haldwani and across Kumaon/Uttarakhand who are building, finishing or renovating a home and choosing plywood, veneers, laminates, flooring, windows, kitchens and hardware. Often deciding as a family, comparing finishes, then visiting the showroom.
- **Also: trade buyers** (interior designers, architects, carpenters, contractors) buying for clients. They know what they want and need a fast path: find the product, set finish and quantity, send the list.
- **Commissioning audience:** this build is a pitch demo for Inspace's owners, who must recognise their own products in it.

## Product Purpose

The website for **Inspace Plywood & Hardware**, a showroom store in Haldwani, Uttarakhand. It shows every range in use inside a 3D home, lets visitors try finishes live, browse the full catalogue, and build a **quote cart** that goes to the store on WhatsApp or as a quote request. Success = a visitor arrives at the showroom or WhatsApp with a concrete list.

## Positioning

The only local store where you can see their actual products (Tattva Designer Series, Voltec, YDME/YDR smart locks, their veneers and laminates) fitted in a real-feeling home, swap finishes yourself, and send a ready list to the shop, instead of scrolling a WordPress catalogue.

## Operating Context

- Purchases are finished in person or over WhatsApp/phone; most items have no public price. Plywood and laminates are sold by the sheet, hardware by the piece.
- Contact: info@inspace.co.in, +91 89582 00063, WhatsApp +91 96506 22273. Hours on their site: Monday to Friday, 10 am to 8 pm.
- Visitors are largely on phones, often on 4G.

## Capabilities and Constraints

- **Cart = quote cart.** Add product + finish + quantity; send as a WhatsApp message or quote request. Show a price only where their site lists one. No payment gateway.
- Product listing and product detail pages are required, with a distinctive transition per product when changing finish/colour.
- Stack: Vite + React + TypeScript, three.js via React Three Fiber, GSAP, Lenis. Lighting baked in Blender (`npm run bake`). Static hosting (Vercel later).
- Open: real prices, stock, delivery, brands beyond those on their site, veneer/laminate/flooring/plywood range names (their pages are empty).

## Brand Commitments

- Name: **Inspace** (Inspace Plywood & Hardware, Haldwani). New premium identity approved; their old logo and colours are not binding.
- Product names, models and photos come from inspace.co.in and must stay accurate.

## Evidence on Hand

- Hardware catalogue (44 pieces with photos and product links) in `src/data/catalogue.ts`; featured products in `src/data/products.ts`. Photos hot-linked from inspace.co.in.
- Listed prices only: YDME100NxT ₹15,499, YDM 4115-A ₹28,499.
- Category photos from their site (kitchens, veneers, windows, decoratives, Tattva).
- CC0 textures from Poly Haven in `public/tex/`.
- **No testimonials, customer counts, years in business or brand partnerships on hand. Do not fabricate them.**

## Product Principles

1. Their real products, accurately named, are the hero; nothing invented.
2. Seeing a finish in place beats describing it.
3. Every path ends at a concrete next step: a list on WhatsApp or a showroom visit.
4. Fast on a phone over 4G.
5. Homeowner language first, with trade-level detail one tap away.
