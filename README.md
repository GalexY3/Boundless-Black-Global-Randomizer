# Boundless Black Global Randomizer

[Download the current ZIP (main)](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/archive/refs/heads/main.zip) · [Guía en español](README.es.md) · [Changelog](CHANGELOG.md)

Build a seeded run of **Boundless Black 2** for Nintendo DS. The randomizer and updater run in your browser and process files locally. The ZIP contains the tools. Use your own clean **Boundless Black 2 v1.0 or v1.0.1** ROM. Support for v1.0.8 is tracked separately. [Issue #14](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues/14)

## 1.7.59 · Route 14, rewards and experimental Challenge AI

Pickup and gift rolls exclude medicine, Repels and escape items. Route 14 includes the local Mega Stone event. Shared per-run tables retain their slot indices and can also affect shops. Challenge adjusts Thunder Wave and support moves. Both versions won 863 of 2,200 validation battles. [Benchmark and limitations in Spanish](AVENTURA.md).

## 1.7.58 · Challenge AI: Rescate

In singles, the Rescate profile can reinstate a proposed voluntary switch after weighing entry hazards, HP left and revealed opposing attacks. It still respects urgent plays, forced replacements and the existing 16-action memory. Challenge AI stays optional and off in the four presets.

- **Existing run:** make copies of your ROM and normal save. Open the new [updater](actualizar.html), add both copies and keep your current rules. Match the output filenames and choose **Continue** in melonDS (not an old save state).
- **Evidence:** in 69,120 Showdown battles, Rescate scored **+0.12 percentage points** vs 1.7.55 (95% CI −0.14 to +0.38) and **−0.03** vs the private prototype (−0.10 to +0.05). Neither comparison establishes superiority. No benchmark against the original game AI or timing on physical hardware. [Method, checks and exact binary](nativo/pruebas-showdown.md#1758).

## 1.7.55 · Evaluating damage before switching

In singles, **Challenge AI** evaluates available attacks before choosing a replacement after a knockout. It also checks whether a proposed defensive switch can survive entry and apply pressure. It uses revealed moves rather than the opponent's hidden move slots. The new evaluation leaves doubles unchanged.

- **Existing run:** back up your ROM and normal save. Open `actualizar.html`, select copies of both files and keep your current rules. Match their base filenames and choose **Continue** in melonDS, not an old save state.
- **New run:** Challenge AI remains off in all four presets. Enable it explicitly in `Randomizador-Boundless.html`.
- **Evidence:** 1.7.55 beat 1.7.53 by 1.82 percentage points in the first Showdown test and by 0.14 in a separate repeat. The repeat did not establish superiority. See the [tests and limitations](nativo/pruebas-showdown.md#1755).

## 1.7.53 · Choosing a replacement after a knockout

In singles, **Challenge AI** compares the HP left after entry hazards with the opposing attacks it has seen. A faster finisher is not safe against a revealed priority move. A weak priority hit does not count as a knockout, and a speed tie is not a guaranteed win. The AI also tries to save a unique resistance for later.

- **Existing run:** back up your ROM and normal save. Open `actualizar.html`, select copies of both files and keep your current rules. A run that already uses Challenge AI is upgraded automatically. Match the names of the new ROM and save and use **Continue** in melonDS, not an old save state.
- **New run:** open `Randomizador-Boundless.html` and explicitly enable Challenge AI. It is off in all four presets.
- **Tests:** [methods and results](nativo/pruebas-showdown.md#1753) · [interactive lab](simulador/README.md). The source ZIP includes the offline HTML tools. Running the lab from source also requires Node and the preparation steps in its guide.

In 4,800 direct Showdown battles, 1.7.53 won 52.31% against 1.7.50. Against three other opponents, the win rates were 56.28% (1.7.53), 56.12% (1.7.50) and 53.90% (1.7.46). The latter comparison does not establish a clear advantage over 1.7.50. These are simulator results, not measured in-game win rates.

## 1.7.47

[Download the 6v6 web lab](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/raw/refs/heads/main/docs/index.html) and open the HTML in a browser. No Node installation or ROM is needed. Optional Randomlocke shuffles abilities and movesets separately. After a match you can review and publish your teams, decisions, notes and ratings in a public GitHub issue. Both the generator and updater link to the lab.

## 1.7.46

Challenge singles consider sleep when faster and direct damage is low. Grass targets receive no Sleep Powder or Spore bonus. The simulator rules out Poltergeist after observing item loss.

## 1.7.45

Challenge singles consider opening with Stealth Rock when faster, under little immediate threat and unlikely to deal substantial direct damage. Existing hazards and immediate KOs take precedence.

## 1.7.44

Challenge singles discourage nonlethal Fake Out and First Impression with Choice items, consecutive voluntary switches and immediate returns.

## 1.7.43

When faster and resistant to expected coverage, Challenge singles allow for unseen moves by budgeting at least half of maximum HP per exposed exchange in two- and three-hit plans. This estimate does not change damage or move memory.

## 1.7.42

Challenge estimates opposing coverage from revealed attacks after two distinct moves including an attack. Fast replacements get extra credit when they can also threaten damage.

## 1.7.41

Challenge evaluates current offensive, defensive and Speed stages. After four observed moves, its coverage estimate uses revealed attacks instead of assuming same-type moves.

## 1.7.40

Challenge singles consider switching from the first opposing offensive boost and favour reserves that can target the less boosted defence.

## 1.7.39

Challenge singles now require more HP and a safer window to set up. Priority remains useful for dealing damage before fainting.

## 1.7.38

Challenge filters late Fake Out and First Impression and checks shared types for Synchronoise. It retains revealed information throughout battle, learns Protect patterns and evaluates two-turn replies.

## 1.7.37

After an Attack or Special Attack boost, Challenge scans the ROM move table for plausible damaging priority. Species does not limit the search. Once all four moves are revealed, only observed moves count.

## 1.7.36

In Challenge singles, the AI checks priority before committing to a knockout. Against a boosted opponent it can look for a resistance to plausible physical priority, including moves outside the species' usual learnset.

## 1.7.35

Challenge singles prioritize faster finishing attacks and take more setup opportunities. Existing installations migrate automatically. The [local lab](simulador/README.md) lets you play 6v6, log predictions and review AI decisions. [Benchmark and limitations](nativo/pruebas-showdown.md).

## 1.7.34

Challenge singles distinguish immediate finishes from charging moves. The AI accounts for Power Herb except on Sky Drop and favors reliable non-recoil finishes. The charge check does not yet detect sunlight. Existing competitive AI installations migrate automatically. [Showdown tests](nativo/pruebas-showdown.md).

## 1.7.33

Challenge singles now score immediate damage separately from repeatable two-turn attacks. The AI reassesses heavy hits, recoil moves, Knock Off, priority, speed control and screens. Existing competitive AI installations migrate automatically. [Showdown tests](nativo/pruebas-showdown.md).

## 1.7.32

In Challenge singles, the AI now checks reserve moves with PP, known immunities, speed and HP after entry hazards before switching. It avoids immediately switching back against neutral threats. Existing competitive AI installations migrate automatically. [6v6 benchmark](nativo/pruebas-showdown.md).

## 1.7.31

Challenge singles now consider a potential counter when the outgoing opponent survives, using revealed coverage to reassess setup and switches. Existing Challenge installations update automatically. [Showdown 6v6 benchmark](nativo/pruebas-showdown.md).

## 1.7.30

Challenge singles prefer a reliable normal-speed finish when ahead on speed with enough HP and no revealed opposing priority. The AI uses fewer weak priority attacks and times setup according to speed. Existing Challenge installations update automatically. [Mixed-opponent 6v6 benchmark](nativo/pruebas-6v6.md).

## 1.7.29

Challenge singles now consider both visible types and revealed damage, favor resistant pivots and save faster teammates for late turns. The AI uses more priority when it expects to be knocked out before acting. Existing Challenge installations upgrade automatically. [6v6 benchmark](nativo/pruebas-6v6.md).

## 1.7.28

Challenge singles remember defensive switches for up to 32 turns, use priority more selectively and reassess switches after stat drops or opposing setup. Existing Challenge AI installations upgrade automatically. [6v6 benchmark](nativo/pruebas-6v6.md).

## 1.7.24

Challenge considers switching when resisted, ranks legal replacements against revealed attacks and adapts after a failed switch prediction. Penalizes unsafe Focus Punch and Phantom Force against Ghost immunity. Existing Challenge ROMs migrate through the updater.

## 1.7.23

Fixes the Challenge AI load crash. Update affected 1.7.22 ROMs with the updater and resume from a regular save. Avoid old emulator states.

## 1.7.22

- **Challenge trainer AI** tracks up to 16 consecutive observations per matchup in singles and doubles. It detects cycles up to six turns long and adjusts confidence based on recent successes, misses and HP. Memory lasts one battle. Existing 1.7.20 and 1.7.21 Challenge AI patches upgrade automatically.
- **Switches** can exploit predicted Protect, recovery or setup turns. The AI checks revealed coverage, the second opponent and estimated Stealth Rock and Spikes damage before switching. Frequent switches favor hazards and pivot moves.
- **Gen 9 status rules** is a separate opt-in setting. Poison Fang now has a 50% chance of bad poison and Facade ignores the physical damage penalty from burns. Full paralysis stays at 25%, ordinary sleep at 1–3 turns and flinching remains possible while paralyzed.

## 1.7.21

Competitive Challenge AI in singles can predict a repeated defensive switch after observing the same pivot twice against a move type. It compares available coverage, loses confidence on a missed read, and recognizes alternating Protect and attack turns. The tactical switch routine waits one turn before switching again. No queued player inputs are read.

Updating a ROM with 1.7.20 Challenge AI upgrades these routines automatically. [Download the interactive turn comparison in Spanish](Simulacion-Challenge.html) and open it locally.

## 1.7.20

Enable **Competitive trainer AI in Challenge Mode** in the randomizer or updater and select Challenge in-game. Off by default. Local trainer and facility battles use the extra scoring in Challenge only. Easy and Normal retain their previous behavior.

The AI compares minimum estimated damage with remaining HP, weighs priority and accuracy, remembers revealed moves and displayed abilities during the battle, and considers bench resistances and coverage. In doubles it weighs spread damage against friendly fire. Native emergency switches still take precedence. Estimated KOs are not guaranteed.

## 1.7.19

- **Exclude Repels and Escape Ropes from rewards** removes all three Repel types and Escape Ropes from reward rolls.
- **One reward per Ogerpon mask** reserves one event per type. Include your .sav when updating to count the Bag, party and PC. Spare copies in the Bag become missing masks, then Cheri Berries. Use Continue with the matching updated save.
- **Randomize teams with alternate forms** removes whole-team protection in dynamic trainer ROMs. For new games leave alternate-form team protection unchecked.

## Start or update a run

Excluding Legendary and Mythical Pokémon also excludes their exclusive gear and transformation stones from randomized rewards. Ogerpon’s masks, Genesect’s Drives and Silvally’s Memories remain eligible.

Enable **Show evolution requirements in Pokédex INFO (L + SELECT)** in the randomizer or updater. In a caught Pokémon's INFO screen, hold L and press SELECT to view and cycle through its evolution cards. Press SELECT on its own to read the species description.

Duplicate TM rewards can become random ordinary items with category and per-save randomization enabled. To restore this behavior in an existing ROM, select the duplicate TM option in the updater.

The evolution items, Mega Stones and Memories stalls in Driftveil Market keep their original items and prices. The updater restores their stock in existing ROMs.

1. Extract the ZIP and open [Randomizador-Boundless.html](Randomizador-Boundless.html). Choose **English** or **Español** at the top.
2. Select your patched Boundless `.nds`, pick a preset, and review the options in **Pokémon**, **Battle**, **Items & TMs**, and **Rules**.
3. Generate the `.nds` and open it in melonDS. The optional spoiler log lists the replacements. To share the same build, use the same base ROM, randomizer version and exported settings.

To update, save in-game first. Open [actualizar.html](actualizar.html) and select your current randomized ROM. You can also select your normal save to download a copy with the same base filename as the updated ROM. If you only selected the ROM, give a copy of your `.sav` the same base filename. Place both files together, start the game and choose **Continue**. Save states restore the code that was loaded when you saved them. The updater keeps existing generation settings. Use a clean base to start with a different set of generation options.

### Playing again with different starters

Enable **Randomize starters** and **Reroll starters in-game**. Open Bianca’s case in a new game, or load a normal save made before the choice and open the case again. A save state made with the case open restores the trio already on screen.

For an existing ROM with fixed starters, use the updater’s **Roll starters in-game** checkbox. It uses the standard pool of non-Legendary and non-Mythical three-stage lines for that conversion. A starter you already received stays in your save.

### Changing the moves taught by TMs

In the development version on `main`, open **Items & TMs** and select **Randomize the move taught by each TM**. This option is off in every preset. When enabled, the existing 119 TMs can teach moves from Boundless, including Generation IX moves. For example, TM35 can teach Ivy Cudgel. The disc color and Bag description match the assigned move. HMs keep their moves and original locations. The updater replaces any HM move assigned to a TM by an earlier randomizer. The one-hit KO ban still applies if enabled.

The updater has its own unchecked box with the same name. Select it to randomize an existing ROM with its original TM assignments. Updating again preserves assignments that are already randomized.

The updater can also randomize the pending Pokéstar Studios gift independently. It preserves any species the ROM already rolled for that gift and repairs older ROMs that sent Cosplay Pikachu to the PC when the party was full. Pokémon already received stay in their box.

The updater can randomize fixed Mega Stone pickups missed by earlier versions. This affects the stones still on the map. By default, any save you select is verified and copied byte for byte, including all stones you already received.

Enable **Shiny Potion at Pokémon Centers** to buy it for ₽50,000 at the special counter. The next wild Pokémon generated automatically consumes one potion from the Bag and is guaranteed to be Shiny. Each Pokémon uses one dose, including in double encounters. Trainers, Eggs and gifts are unaffected.

**Exclude Legendary and Mythical Mega Stones** removes 13 stones from the reward pool without excluding Pokémon. In the updater, select your normal save too to exchange excluded stones in the Bag for missing stones of the same kind. The party and all 40 PC boxes count toward ownership. To exchange a held stone, take it off and save before updating. Both options are off by default.

Enable **Reroll duplicate Mega Stones in rewards and the selected save** and select both the ROM and the `.sav`. The updater counts stones held by the party and all 40 PC boxes, keeps one Bag copy of each stone that nobody holds and exchanges extra copies for missing stones of the same kind (Mega or Gigantamax). The patched ROM checks the Bag, party and PC before awarding supported pickups and gifts. This option is off by default. It leaves Pokémon and shops untouched. If two Pokémon hold the same stone, take one off and save before updating to exchange the extra copy in the Bag. When the pool is exhausted, the original stone is kept.

## What each option changes

| Setting | What happens |
| --- | --- |
| Wild encounters by area, globally, or by slot | Area mode maps each species once for each encounter table. Global mode uses the same replacement wherever that species appears. Slot mode rolls each entry independently, so two slots for the same species can become different Pokémon. All three are fixed at generation. |
| Wild encounters by badge count | Each ordinary grass, surfing or fishing encounter rolls during play. The badge count controls the eligible base stat totals. The location still sets the level, subject to your level modifier. |
| Species pool and similarity | Choose the full Boundless Pokédex or species already found in the wild. Filter out Legendary and Mythical Pokémon independently. Fixed replacements can match base stat totals, prioritize a shared type, or ignore similarity. |
| Starters, static Pokémon and trades | Starter choices come from three-stage lines. Choose an in-game roll whenever Bianca’s case opens or fix the trio when generating the ROM. Static randomization includes Pokémon gifts, such as N’s gift, the PWT prizes, fossil restorations and gift Eggs. In-game trades keep the original requested species. |
| Hidden Grottos | The seed fixes Pokémon for eligible Grotto slots. Levels, item slots and respawn rules still come from the game. |
| Badge Eggs and faster hatching | A Pokémon Center breeder can give one earned Egg per badge, one per conversation. Faster hatching takes one Egg cycle. A full party can return to claim the Egg later. |
| Party form changer | In Aspertia City's Pokémon Center, choose a party member and a supported form. Rotom and Deoxys keep their unlock requirements. Forms driven by held items, fusions or battles keep their own rules. |
| Solo and final evolutions | Solo methods make selected trade, move and party requirements playable alone. The final-stage rule applies to compatible encounters, trainer teams, gifts and trades from level 50. |
| Trainer teams | Keep the Boundless teams, assign a fixed replacement per species, roll team slots separately, or reroll each battle by badge count. Teams keep their size and slot levels. Held items, moveset adaptation and alternate-form team protection are separate settings. |
| Trainer held items and adapted moves | Only occupied held-item slots reroll. The item pool grows with badges. Adapted movesets take up to four moves the replacement can learn at its current level. |
| Abilities and Mega pairs | Randomize abilities and apply removal lists independently. Under **Battle → Exclude individual Abilities**, each of Wonder Guard, Huge Power, Pure Power, Parental Bond, Moody, Arena Trap and Shadow Tag has its own unchecked box. The three-slot option assigns two distinct standard Abilities and one Hidden Ability to every eligible form, including Megas and Gigantamax forms. Forms that rely on a signature Ability keep their original slots. Transformations link corresponding slots across forms. |
| Improved trainer AI | An optional adjustment favors damage when an attack is available and discourages repeated status moves and stat boosts. |
| Trainer attacks from four badges | An independent option gives each opposing Trainer Pokémon at least two distinct damaging moves with 60 or more base power. Teams that already meet the minimum keep their moves. |
| Gigantamax Pokédex pages | With the Pokédex ability panel enabled, select this option to cycle through Gigantamax and Mega pages with **Y** in **INFO** for a caught species. |
| Level-up moves | Keep, reorder within level bands, roll per species, favor matching types, or roll per individual Pokémon. The individual mode uses a seeded list across initial moves, level-ups, Move Reminder and Day Care. Aura Wheel stays exclusive to Morpeko. |
| Field items and gifts | Includes supported ground items, NPC gifts, Gym TMs and bins. The optional roll-on-pickup mode covers eligible visible and hidden pickups. A location's reward is stable on reload and when retrying with a full Bag. With item randomization enabled, **Vary items and rewards between new games** changes supported pickups, NPC gifts, Gym rewards, bins, Grotto items, shop stock, Game Corner prizes and battle rewards when you start a New Game on the same ROM. It is off in every preset. A save retains its distribution, TMs and Mega Stones stay within their categories, and Game Corner options show the actual item or TM move name and price before purchase. |
| TMs and Game Corner | The move each TM teaches, TM compatibility, and which TMs are available as rewards or in shops are separate settings. TM compatibility keeps the number of compatible TMs per species or form. Shops and exchanges can stock different TMs. Duplicate rewards can become a regular item if you already own the TM and that option is enabled. |
| Optional trainer rewards | Each of 15 supported guest trainer battles can give an extra seeded reward on the first win. The game uses its standard item-receipt message. If the Bag is full, talk to the same trainer again. |
| Item filters | Exclude healing items, Mail, Mega Stones, Exp. Share, X items, and berries without an effect in battle separately from supported pools. The berry checkbox is off in every preset and also covers the Black Tower and White Treehollow reward table. Reusable equipment can change pickup locations. Shops keep their original Poké Ball selection. The ₽1 Poké Ball setting changes prices in cash shops and disables resale for those balls. |
| Shiny odds | Enter an even denominator from 2 to 65,536. The UI shows the actual per-roll odds, which may round slightly. Some encounter types receive extra rolls. |
| Nuzlocke | Enforces permanent faints and one regular catch per named location after Bianca's Route 19 tutorial. You can flee a family already caught. Catching a duplicate, defeating an eligible Pokémon, or fleeing a new family spends the regular chance. Shinies are bonus catches. Optional static and Grotto counters give those encounters their own chances. |
| Wipe recovery | A full wipe is confirmed when healing with no available Pokémon in the party or PC. Recover one Pokémon and catch five regular Pokémon before location limits resume. With badge Eggs enabled, a full wipe forfeits the next unclaimed Egg. |

### Scripted gifts and Gym rewards

| Source | What changes |
| --- | --- |
| N’s gift in Driftveil City | With static randomization on, Rood gives a seeded level-25 Pokémon. It keeps N as its original Trainer. |
| Route 6 lab gift | With static randomization on, the lab gives a seeded level-30 Pokémon. The four Deerling on display are part of the lab exhibit. |
| Pokéstar Studios gift | With static randomization on, the level-25 Cosplay Pikachu is replaced by a seeded Pokémon. If the party is full, the gift goes to the PC. With the option off, the original Cosplay Pikachu is awarded. The same seeded species is awarded to the party or sent to the PC. Rental Pokémon remain part of the films. |
| Unova and Johto Gym Leader rewards | Field item randomization changes the eight Unova TMs and five Johto TMs. The game shows the reward you actually received. The three Johto item prizes are also randomized. The SecretPotion and SquirtBottle still serve their original progression checks. |
| Kate’s reward on Route 34 | Part of the NPC gift pool. It is still one item, and the Bag space check uses the item that was rolled. |

The updater adds the expanded gift and encounter rolls to existing runs that already use the corresponding options. Gifts already claimed stay in your party or PC. Rood and the lab ask you to make room if your party is full.

The static roll also covers the PWT’s eight prizes, the Pokémon sold on Marvelous Bridge, fossil restorations, gift Eggs, Lillie’s gifts, and the species you fight in Ultra Wormholes. The dialogue, event flags, and route unlocks still follow the original encounter. Alder’s Kubfu stays available for the quest that asks you to raise it and choose a scroll. Field item randomization includes the Sprout Tower gift, the two-item Route 32 fishing gift, and the reward for handing in the Red Scale. The exchange still requires the Red Scale.

## In-game controls

- **POKEDEX** opens the selected party Pokémon's entry when the party shortcut is enabled. Press **B** to return to the same Pokémon. If the main party menu is full, find it under **POKEMON INFO**.
- In Pokédex **INFO**, press **L**, **R**, or **L+R** for the first, second, or Hidden Ability. **Y** cycles through a caught species' Mega entries and returns to the base-form abilities after the last Mega. The ability slots align in columns, with the Hidden Ability and Mega variant marked in gold. **SELECT** shows the species description.
- In the **Fight** menu, hold **SELECT** on a move to see its type, category, power, accuracy and effect. **Y** activates Mega Evolution when available. Hold **R** to see current Pokémon types beside their HP bars. Both panels use English labels and type names.
- Tick the **PokéVial** checkbox in **Bag → Key Items** to register it to **Y** alongside your other shortcuts. The Bag and Y both ask you to confirm before spending one charge. An empty vial shows a message, and a healthy party costs no charge. You get one charge on your first Pokémon Center visit after choosing a starter. Heal at a Center to refill it.
- Wild and trainer encounters use the original Boundless transitions. v1.7.10 restores the battle camera and preserves registered PokéVial shortcuts when updating an earlier ROM.
- In a Nuzlocke run, use the **Xtransceiver** from Key Items to see the location's catch status.

Boundless Black 2 is by [magickappy](https://magickappy.github.io/boundless-black-2/). Randomizer issues can be reported in the [GitHub tracker](https://github.com/GalexY3/Boundless-Black-Global-Randomizer/issues).
