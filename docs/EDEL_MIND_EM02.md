# EM-02 / 0.0.40 — 2026-12-05
## Implementation
- Added edel-grammar.js, a lightweight context-filtered clause composition engine with 38 rule families. Each row: stable rule ID, topic, minimum friendship level, eligible periods, heads, monologue tails, conversation tails, season, mode, condition.
- Topic-specific clauses avoid unrestricted cross-topic concatenation. Grammar reads date/time/meal state and friendship from EM-01; no new canonical claims or external requests. Fictional lines await author review.
- Existing handwritten talk remains at 28% when awake; proposals, record lines, special chants, sleep/wake and meal schedules unchanged. Grammar output disables random thought-photo overlay as in EM-01.
- Topic-weighted sampling discourages recent topics, rejects exact text within last 30 when alternatives exist, favors unused fragments. History now records rule/fragment IDs, engine version, topic and context tags; old saves still readable. No upload or automatic learning.
- Meal-memory text uses today's most recent elapsed meal only; companionship after a meal remains possible. Actual food, user records and rewards unchanged.
## Test
- Enumerated 651 distinct outputs across test contexts (12 months, 4 day periods, 7 friendship levels, 2 modes, 2 hunger states; one representative food).
- 10,000 consecutive generated outputs at evening Lv20, mixed talk/solo, simulated: 0 exact repeats in preceding 30; 55 adjacent same-topic transitions.
- Validated sleep guard, minimum friendship, meal/hunger conditions, no player-address terms in generated solo, JS syntax. This is not a semantic proof or real mobile browser test.
## Follow-up
- EM-03: deeper state, conversation arcs, mood/expression; EM-04: calendar/weather, EM-05/06 feedback and censorship; news later. Existing favorites remain local; replay not implemented.

## Follow-up validation
- em02.2: improved meal recall phrasing; all 32 meal patterns verified in both modes, 384 unique meal-memory outputs. 1023 distinct outputs across full level-20 context enumeration (seasons, day periods, two modes, hunger states, all meals; theoretical across contexts, not simultaneous availability).
