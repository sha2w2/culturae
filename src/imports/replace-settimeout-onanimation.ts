**Prompt 1 — Replace setTimeout with onAnimationComplete (Smoothness +1.0)**

**Description:**
Every page navigation in Culturae currently uses hardcoded setTimeout chains to delay navigation until animations finish. If the animation and the timer drift even slightly out of sync, judges experience a flash of blank content or a dead frozen moment between pages. Replacing these with Motion's onAnimationComplete callbacks means navigation fires exactly when the exit animation finishes — never before, never after. This is the single highest-impact fix in the entire improvement plan because it affects every page transition in the app.

**Figma Make Prompt:**
"Audit every component in the application that uses setTimeout in combination with navigate() or route changes. Replace all of these patterns with Framer Motion's onAnimationComplete callback on the exit animation. Specifically: wherever you find a pattern like 'animate something, then setTimeout(() => navigate(path), Xms)', refactor it so the navigate() call lives inside the onAnimationComplete prop of the Motion component performing the exit animation. For page-level transitions, if you are using a wrapper motion.div with an exit animation, add onAnimationComplete to that div and trigger navigation there. For the SoundToggle and any other components that trigger navigation after playing a sound, chain the navigation to the animation completion rather than a fixed timer. Ensure AnimatePresence has mode='wait' set wherever exit animations must complete before the next page enters. After this refactor, remove every navigation-related setTimeout from the codebase entirely. The goal is zero hardcoded timing delays on any navigation action — all timing is driven purely by animation completion callbacks."

---

**Prompt 2 — Supabase Fusion Ratings (Innovation +1.0)**

**Description:**
Currently every rating a user gives a fusion exists only in their own localStorage. No other user ever sees it. This means the Gallery's rating counts and breakdowns are entirely fabricated per-session, which undermines the community premise of the feature. Moving fusion ratings to Supabase transforms the Gallery from a personal toy into a genuinely living community artifact where ratings accumulate across all users in real time. This is the most direct response to the feedback's explicit criticism that the app is entirely localStorage-only despite having Supabase infrastructure available. One table, four queries, and the innovation story changes completely.

**Figma Make Prompt:**
"Integrate Supabase to power the fusion rating system in FusionGallery.tsx. Create a Supabase table called 'fusion_ratings' with the following columns: id (uuid, primary key, auto-generated), fusion_id (text, the fusion's unique identifier), rating_tier (integer, 1-5 representing the five emoji rating tiers), created_at (timestamp, auto-generated). Configure row-level security to allow anonymous inserts and public selects so no authentication is required.

In FusionGallery.tsx, replace the current localStorage-based rating read and write logic with Supabase queries. On component mount, fetch all ratings from the fusion_ratings table grouped by fusion_id and rating_tier using a select query, then aggregate them client-side into the existing rating format the Gallery cards already expect. When a user submits a rating on any card, insert a new row into fusion_ratings with the fusion_id and rating_tier, then optimistically update the local UI state immediately so the interaction feels instant, followed by a re-fetch to confirm the real count. 

For the seed community fusions in fusionData.ts, migrate their hardcoded rating counts into the Supabase table as seed data so the Gallery never appears empty on first load.

Keep the existing localStorage rating logic as a fallback — if the Supabase connection fails for any reason, fall back to localStorage silently and show a small 'Community ratings unavailable' notice in Cormorant Garamath italic beneath the sort controls. This ensures the Gallery never breaks regardless of connection state.

Display a subtle 'Live Community Ratings' label in Cinzel 10px with a small amber pulsing dot next to the sort controls when Supabase is connected and returning data, so judges can see the real-time community data is active."

---

**Prompt 3 — Responsive Sizing (Smoothness +0.5)**

**Description:**
The Explorer's Deck cards are hardcoded at 380×520px and the home menu pentagon is hardcoded at 600×600px. On any screen smaller than these dimensions the layouts overflow, break, or become unusable. Since judges may test on various devices or window sizes, broken layouts directly cost smoothness points. Both fixes use CSS clamp() and scale transforms to preserve the exact visual design while making it work at any size.

**Figma Make Prompt:**
"Make two components responsive without changing their visual design.

First, in ExplorersDeck.tsx, replace the hardcoded card dimensions of 380px width and 520px height with responsive values. Set the card width to clamp(280px, 85vw, 380px) and the card height to clamp(380px, 70vh, 520px). Ensure all internal card typography scales proportionally — use clamp() for font sizes as well: the region name title from 24px to clamp(18px, 4vw, 24px), the Latin phrase from 16px to clamp(13px, 3vw, 16px), and body text from 13px to clamp(11px, 2.5vw, 13px). The card stack offset values (8px and 16px vertical offset for second and third cards) should remain fixed as they are small enough to work at all sizes.

Second, in Home.tsx, wrap the entire pentagon menu container in a responsive scale transform. Calculate a scale factor as Math.min(1, (windowWidth - 40) / 600) where windowWidth is read from a useWindowSize hook. Apply this scale factor as transform: scale(scaleValue) to the pentagon container div, with transformOrigin: 'center center'. Add a useWindowSize hook that listens to the resize event and updates the scale factor reactively. This approach preserves the exact orbital geometry, animation, and button positions at all screen sizes while simply scaling the whole unit down on smaller screens.

Add a useWindowSize custom hook in a new file /src/hooks/useWindowSize.ts that returns the current window width and height, updates on resize using a debounced event listener with a 100ms delay, and cleans up the listener on unmount."

---

**Prompt 4 — Guided Journey Prompts (Clarity +0.5)**

**Description:**
The feedback notes that the journey between features relies entirely on the user discovering connections themselves. A judge spending limited time with the prototype may never experience the quiz-to-atlas-to-fusion-to-chord flow that makes the app's ecosystem concept tangible. Adding three specific micro-prompts at the natural handoff points between features guides judges through the full experience without being heavy-handed, while staying completely within the Renaissance voice of the application.

**Figma Make Prompt:**
"Add three guided journey prompts at the natural transition points between features. Each prompt must use the existing Renaissance aesthetic — Cormorant Garamond italic, amber #c4952a color, parchment background, ornate SVG divider — and must never appear more than once per session using localStorage flags.

First prompt — after quiz completion: In QuizResults.tsx, below the existing action buttons, add a new section that appears after a 1000ms delay once results are shown. Display the text 'Your kindred regions await their scholar on the Cultural Atlas' in Cormorant Garamath italic 15px with a button beneath it labeled 'Journey to the Atlas' in Cinzel 13px with amber border. Clicking this button navigates to /atlas with the quiz result region as the highlight parameter. Store 'culturae_quiz_prompted' in localStorage after this prompt appears so it only shows on the first quiz completion per session.

Second prompt — after posting a fusion to the gallery: In FusionLab.tsx, immediately before navigating to the gallery after a fusion is posted, show a brief interstitial overlay (not a blocking modal — a bottom-anchored banner) saying 'Your fusion trail has been inscribed upon the Living Map — and your Cultural Chord awaits' in Cormorant Garamath italic. Include two small buttons side by side: 'Hear the Chord' which navigates to the gallery and auto-triggers the Cultural Chord for the just-posted fusion, and 'View on Atlas' which navigates to /atlas. This banner animates up from the bottom over 400ms and the user can dismiss it or let it auto-dismiss after 5000ms.

Third prompt — first visit to home menu: In Home.tsx, on the very first visit (check localStorage for 'culturae_initiated'), show a single pulsing label in Cormorant Garamath italic 12px centered below the pentagon reading 'Hover upon a sphere to begin your expedition' with a subtle upward-pointing arrow SVG. This label fades out completely after 4000ms and never appears again once localStorage flag 'culturae_menu_hinted' is set."

---

**Prompt 5 — Scholar's Contradiction (Originality +0.5)**

**Description:**
Currently quiz results show a ranked list of personality dimensions with percentages. This is functionally a standard scoring tally. The Scholar's Contradiction adds a genuinely novel layer — when two of the user's top three results are culturally or psychologically opposite, the app surfaces that tension explicitly as a named Latin paradox and identifies a specific region that embodies both traits. This transforms the quiz from a categorization tool into a genuine moment of self-discovery, which is the app's entire thesis.

**Figma Make Prompt:**
"In QuizResults.tsx, add a 'Scholar's Contradiction' section that appears when the user's top three ranked results contain two dimensions that are defined as opposites.

Define a CONTRADICTIONS object in DiscoveryQuiz.tsx that maps pairs of opposing dimensions to a Latin paradox name and a bridging insight. Include at minimum these pairs: mellow vs intense maps to 'Concordia Discors' (Latin for harmonious discord) with insight 'You contain the stillness of deep water and the fury of its storm'; sophisticated vs unpretentious maps to 'Humilis Sapientia' with insight 'You seek refinement yet are most alive in simplicity'; adventurous vs disciplined maps to 'Audax Moderatio' with insight 'You crave the unknown yet are most powerful with a map in hand'; nurturing vs bold maps to 'Fortis Caritas' with insight 'You build shelter for others yet burn brightest in open fire'; emotional vs disciplined maps to 'Ratio et Passio' with insight 'Reason and passion wage their ancient war within you'.

After tallying quiz scores and generating rankedResults, check whether the first and second or first and third ranked dimensions form a known contradiction pair. If they do, render a new section below the main result card with a thin ornate SVG divider above it. Display the Latin paradox name in Cinzel 20px amber, the insight text in Cormorant Garamath italic 15px dark brown, and below that a line reading 'One region holds both truths:' followed by the name of a specific atlas region from atlasData.ts that is pre-mapped to each contradiction pair. Include a button 'Discover this Region' that navigates to /atlas with that region highlighted. Style the entire section with a slightly darker parchment background (#ede3d2) and subtle amber border to distinguish it visually from the main result without breaking the aesthetic."

---

**Prompt 6 — Generative Fusion Naming (Originality +0.5)**

**Description:**
Currently fusion names are generated by a hash function pulling from two generic arrays of 20 fusion names and 20 descriptions. The result feels arbitrary — the name has no relationship to the actual regions or ingredients selected. Replacing this with a construction system that draws vocabulary from the selected regions' own Latin phrases, cultural descriptors, and ingredient names creates fusion names that feel etymologically meaningful and unique to that specific combination. This directly addresses the feedback's note that the Fusion Lab is fundamentally a category picker feeding a random name generator.

**Figma Make Prompt:**
"Replace the existing generateCulinaryFusion() hash-based name generator in fusionData.ts with a constructive naming system that builds fusion names from the actual cultural vocabulary of the selected regions.

Create a new function buildFusionName(selectedRegions: AtlasRegion[], path: 'sweet' | 'savory') that constructs a name using this logic: extract one evocative word from each selected region's latinPhrase translation (e.g., from 'I carry the memory of fire' extract 'fire'), take one word from each region's signatureGenres array, and one word from the region's displayName. From these extracted words build a name following one of three structural templates chosen based on the number of regions: two regions use '[Word1] and [Word2] Confluence', three regions use 'The [Word1] of [Word2] and [Word3]', four or more regions use 'Chronicle of [Word1], [Word2] and the [Word3] Accord'. Capitalize all words appropriately.

Similarly replace generateCulinaryFusion()'s description output with a buildFusionDescription() function that constructs a description sentence using the actual dishDescription and flavorLogic fields from the selected regions' atlas data, weaving them together with connective cultural language rather than pulling from a generic description array.

Update FusionLab.tsx Step 3 summary to call these new functions instead of the old generators. Display the constructed name as the default value in the fusion name input field so users see a meaningful suggestion they can keep or override. Add a small 'Regenerate Name' button in Cinzel 11px next to the name input that calls buildFusionName() again with a different template index, giving users agency over the generated suggestion without forcing them to type from scratch."

---

**Prompt 7 — CSS Token Audit (Polish +0.5)**

**Description:**
The feedback explicitly noted that some components use raw hex values as inline styles rather than the CSS variables defined in theme.css. This makes the theme harder to modify and signals inconsistency in the codebase. This is a straightforward audit and replacement that requires no new features but completes the polish story.

**Figma Make Prompt:**
"Audit every component file in /src/app/pages/ and /src/app/components/ for inline style properties that use raw hex color values directly. Replace every instance with the corresponding CSS variable from theme.css. The mappings are: #f5e6c8 and #f4ece0 and #ede3d2 → var(--background), #3d2b1f and #1a1005 → var(--foreground), #6b4226 → var(--primary), #c4952a and #d4a830 → var(--accent, define this as a new token if not present), #8b3a3a → var(--destructive). If var(--accent) does not exist in theme.css, add it now as --accent: #c4952a in the :root block. After replacing all raw hex values, do a final search across all component files for any remaining # color codes in style={{ }} props and replace those as well. Do not change any Tailwind class-based color usage — only target inline style objects. Add a comment at the top of theme.css reading 'Single source of truth for all Culturae color tokens — never use raw hex values in component files' to enforce this going forward."