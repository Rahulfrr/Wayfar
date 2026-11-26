
# WAYFAR — Project Instructions

## Product
WAYFAR is a beautiful, shared travel countdown and memory
website for friends and families.

A trip has:
- A live countdown
- Destination and cover image
- Shared bucket list
- Shared photo album
- One scheduled email reminder per participant

The trip and its memories remain accessible after the trip date.

## Design
- Premium travel editorial aesthetic
- Cinematic photography
- Deep navy, warm cream and muted natural colors
- Glass UI used selectively
- Layered depth, soft shadows and subtle motion
- Large expressive typography
- Avoid generic SaaS dashboard layouts
- Avoid excessive gradients, glowing borders and floating blobs
- Avoid unnecessary animations
- Make the mobile experience excellent

## Engineering
- Next.js App Router
- TypeScript strict mode
- Supabase PostgreSQL, Auth and Storage
- Validate all server inputs
- Use Row Level Security
- Never expose service-role keys to the browser
- Keep secrets in environment variables
- Use accessible components
- Handle loading, empty and error states
- Do not use mock data in production features

## Workflow
- Read the existing code before editing
- Work on one feature at a time
- Explain the implementation plan before large changes
- Do not overwrite working features unnecessarily
- Run lint, typecheck and relevant tests after changes
- Report what was tested and what remains incomplete
