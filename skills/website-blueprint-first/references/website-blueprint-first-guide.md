# Website Blueprint First Guide

## Purpose

Lock the plan before coding so the build does not drift into generic filler.

## Use When

- The user asks to create, redesign, or heavily rework a site.
- The brief includes strong taste goals but weak structure.
- The user wants to avoid previous bad outputs and start from a clean direction.

## Do Not Use When

- The user explicitly asks for a tiny implementation change.
- A full approved design spec already exists and only needs coding.

## Discovery Questions

- What is the exact repo/path and source of truth?
- What pages and sections are needed?
- What assets exist and which need generation or placeholders?
- What are the primary references and anti-references?
- What commands will verify the build?

## Decision Tree

- If the site category is unclear, classify it before writing a blueprint.
- If assets are missing, define asset slots and acceptable generation/search strategy.
- If the user asked to proceed, keep blueprint brief and immediately implement.
- Ask only when an unresolved consequential choice or actual authorization boundary blocks the next action; otherwise proceed within existing authorization.

## Implementation Rules

- Blueprint must include audience, offer, page map, section order, visual lane, type, color, media, motion, responsive behavior, and QA.
- Each section needs purpose, content, layout, asset need, and interaction/motion notes.
- Define what will not be built to avoid scope creep.
- For visual-first work, consider a generated image or mockup only when it clarifies the direction.

## Useful Patterns
- Start from the argument (claims with proof), not from a section template. Typical needs by site type, to check against the argument rather than copy: product (the product itself, the workflow it changes, proof, pricing, docs); service business (what, for whom, where, price, how to book); portfolio (the work first, then who and how to contact); hospitality (the place, the offering, booking).

## Anti-Patterns

- Blueprints that list generic sections without visual instructions.
- Starting image generation before defining the page purpose.
- Building from old/bad context when the user requested a fresh start.

## QA Checklist

- Compare final page to blueprint section by section.
- Verify that each published claim still has the evidence identified in the blueprint and that the rendered section answers its intended visitor question.
- Confirm visual lane, asset strategy, and motion model survived implementation.
- Report intentional deviations.

## Acceptance Criteria

- Another agent could build from the blueprint and land in the same direction.
- The user can approve/reject the direction before large edits.

## Scoped execution

Apply the [shared web contract](../../website-operating-rules/references/scoped-web-contract.md) once when execution crosses phases; reuse it if already read. Load only the specialist guidance relevant to the requested surface and deliverable.
