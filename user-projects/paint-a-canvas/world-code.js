// ================= PAINT A CANVAS for bloxd.io =================
// Paste this ENTIRE file into World Code (F8 editor).
// Buttons for Code Blocks are in CODE_BLOCKS.md. Guide: README.md
//
// v12 - NOTHING USABLE. Every weapon, explosive, rocket, fireball, iceball, toxin ball,
//       bouncy ball, grenade, potion, bucket, sapling, seed, spawn orb, kart, car,
//       hoverboard, boat and spawner block is REMOVED the second it lands in your inventory,
//       and you get bloxd's own line - "(item) is not allowed in this lobby." - as it goes.
//       Thrown projectiles are despawned, crafting is refused, mob spawns are blocked and PvP
//       is off. /test keep is a softer mode where the item stays in your bag and only its USE
//       is refused.
//       The sidebar is a fixed 12 lines x 24 characters in every phase, so its box never
//       changes size. Hotbar: 1-5 wool starters, 6 = BUCKET (holding it flies a little message
//       saying which colour it will use - that colour is the last one you painted with - and a
//       click floods the enclosed region with it, as one undo step), 7 = SPADE (RIGHT click it to
//       cycle the brush size - wood 1x1, stone 2x2, iron 3x3, gold 5x5, diamond 7x7), 8 Sponge
//       eraser, 9 Compass undo, 10 Gold Clock redo. Spades and the bucket are whitelisted.
//
// v5 - PAINTING ONLY. The floor of your room is the canvas: one block = one
//      pixel, 50x50 pixels per player. Nothing is ever placed or stacked - the
//      walls are the frame and the floor is the picture.
//        * LEFT or RIGHT click paints the pixel with the block in your hand
//        * 8 Sponge = eraser (rubs one pixel back, undoable)
//        * 9 Compass = undo   10 Gold Clock = redo
//        * the SIDEBAR (top right) animates every second and is the only place
//          the theme, the timer, your points and the rankings live
//        * the shop is only real choices: My Room, Custom Floors, Custom Walls,
//          Arena / Testing  (info menus and the block palette are gone)
//
// ------------------------------------------------------------------
// WHY THE ARENA WAS HALF-BUILT BEFORE (build engine v3 fixes this):
//  1) bloxd SILENTLY DROPS block writes into UNLOADED chunks. The arena
//     is 205 blocks wide - way past the loaded-chunk radius - so a fast
//     rebuild got eaten in the distance.
//  2) Mass-writing too many blocks in one tick can also be throttled.
//  3) If the world code is saved again mid-build, the queue dies and
//     leaves a broken half-arena behind.
// v3 therefore:
//  * paces all placement (calls + blocks per tick budgets),
//  * skips chunks that aren't loaded and retries them later,
//  * hops players around the arena to load far chunks (auto-tour),
//  * VERIFIES every single arena block afterwards with getBlock,
//  * REPAIRS anything that got dropped (slower each retry),
//  * restarts itself on load, so a broken arena self-heals.
// ------------------------------------------------------------------
// ---------------- CONFIG (edit these) ----------------
const C = {
  ORIGIN: [0, 1000, 0], // corner of room 0 interior (y = floor level of the arena).
                        // v15b: the arena is built at y=1000, far above the world's own terrain, so
                        // players never see normal bloxd ground under them and can never dig into it.
                        // EVERY other height in this file is derived from this one number.
  PLOT: 50,           // room interior size = 50 x 50 blocks
  HEIGHT: 50,         // build height above the floor (= wall top)
  GAP: 2,             // WALL THICKNESS between rooms, in blocks.
                      // 2 = TWO LAYERS: every room owns its own wall layer, so a Custom Walls
                      //     choice never bleeds into the room next door (this file).
                      // 1 = the old shared wall (the "everything BUT the 2-layer walls" file is
                      //     this same code with GAP: 1 - nothing else changes).
  PER_ROW: 4,         // rooms per row
  PLOTS: 16,          // total rooms = 4 x 4 grid (= max players)
  BUILD_TIME: 420,    // seconds to build - 7 minutes, one universal lobby timer
  VOTE_TIME: 15,      // seconds per room to vote (15s per room, like the original game)
  RESULTS_TIME: 15,   // seconds of celebration; all rooms are repainted in this window
  ROUNDS: 3,          // rounds, then a new game starts with fresh scores
  // v20: THE POINTS RESET. "Points" = the scoreboard (S.sc) only. Coins, bought items,
  // trails, auras, room styles and the "best room" record are account data and are NOT touched.
  //   "round" = every game (= every round) starts at 0 points   <-- default
  //   "game"  = the scoreboard runs for C.ROUNDS rounds, then starts at 0
  //   "off"   = points keep adding up all session (the old v18c behaviour)
  RESET_POINTS: "round",
  MAX_PLAYERS: 16,    // hard cap - a 17th player is turned away (counts EVERYONE in
                      // the world, not just the players in the game)
  SOLO_VOTE: true,    // if you are the only player, you may rate your own room
  WALL_H: 50,         // room wall height - walls reach 50 blocks above the floor
  WIN_ROWS: [2, 3, 6, 13, 14, 22, 23, 31, 32, 41, 42], // glass rows above the floor
  DOORS: false,       // the real game has no doorways in the room walls
  ROOF: true,         // invisible solid lid over the whole arena
  GRID: 10,           // light-gray floor lines every N blocks (0 = off)
  // ---- build engine (tune with /test speed if needed) ----
  OPS_PER_TICK: 24,        // max setBlockRect calls per tick
  BLOCKS_PER_TICK: 3000,   // max blocks placed per tick
  OP_SPAN: 24,             // max side length of one placement piece (keeps pieces compact)
  READS_PER_TICK: 3000,    // verify reads per tick
  CLEAN_READS_PER_TICK: 8000, // cleanup sweep reads per tick
  VERIFY_PASSES: 4,        // verify -> repair rounds before giving up
  REPASS_MAX: 3,           // max order-restore passes when pieces had to wait for chunks
  AUTO_TOUR: true,         // hop players around to load far chunks
  AUTO_BUILD: true,        // check the arena when the code loads
  // ---- how much ever gets rebuilt (this is what makes a re-paste fast) ----
  CANVAS_ONLY_BOOT: true,  // arena already built? -> only the canvases are repainted
  CLEAN_MODE: "auto",      // "auto" / "off" = never sweep automatically (safe + fast)
                           // "always" = sweep the whole arena on every rebuild
  BUILD_STALL: 30,         // seconds a build may wait for far chunks before it hands
                           // the missing pieces to the verify pass
  BOOT_MAX: 90,            // seconds a paste may spend deciding what to do before the
                           // game starts anyway (the screen can never get stuck)
  SYNC_EVERY: 6,           // v24: seconds between two FULL shop + leaderboard syncs (was 3 -
                           // every sync rewrites every shop tile for every player)
  PULL_TICKS: 2,           // v24: the "are you still in your room?" check runs every Nth tick
                           // (a position read per player per tick was pure overhead)
  BAN_SWEEP_SLEEP: 60,     // v24: seconds a player with a clean inventory may skip the slow
                           // banned-name lap (0 = never sleep). The instant paths - the held slot
                           // every tick, a pickup, any inventory change - never sleep.
  TICKS_PER_SEC: 4,        // bloxd's world tick rate - the watchdog's fallback clock for
                           // a world where the tick's ms argument never arrives
  BUILD_MAX: 420,          // seconds a build may run before the game starts anyway
  DRAG_FLOW: true,         // a held mouse: bloxd's own break is let through on your own
                           // canvas (that is what keeps a drag streaming) and the pixel is
                           // written again right after - /test drag flips this live
  // there is NO round cap: the game never ends and the scores only ever go up
  SIDEBAR: true,           // THE SIDEBAR: api.setClientOption(p, "RightInfoText", lines)
  HIDE_COORDS: true,       // v15b: api.setClientOption(p, "hideCoordinates", true) - v15b client
                           // option ("hides world and chunk coordinates regardless of the player's
                           // setting"). The world code itself never prints a coordinate either.
  SIDEBAR_BARS: 10,        // width of the little ██████░░ bars in the sidebar
  SIDEBAR_TIPS: true,      // rotate a tip line in the sidebar
  VERIFY_SCOPE: "canvas",  // "canvas" = the 16 room floors (~40k reads, seconds)
                           // "arena"  = every block of the arena (~214k reads, minutes)
  UNDER_LAYER: true,       // solid White Concrete slab under the whole stadium
  UNDER_BLOCK: "White Concrete",
  // ---- reset / repaint pacing (the 15s celebration) ----
  QOPS_PER_TICK: 64,       // quick-queue calls per tick normally
  QBLOCKS_PER_TICK: 6000,  // quick-queue blocks per tick normally
  QOPS_RESET: 320,         // ...and while repainting between rounds
  QBLOCKS_RESET: 14000,
  // ---- tools ----
  UNDO_STEPS: 24,          // undo steps remembered per player
  UNDO_GROUP: 0.4,         // edits this close together count as one step (a drag)
  UNDO_CELLS: 80,          // most blocks in one step
  ERASE_GROUP: 0.4,        // v16: seconds of quiet that end one ERASER stroke (a stroke = one step)
  TOOL_COOLDOWN: 0.10,     // v24: seconds between two tool actions (was 0.22 - that was the
                           // single biggest "my clicks do nothing" delay in the game)
  // ---- feel ----
  AURA_LEVEL: 5,           // aura level of the 1s reward burst for the top 3
  AURA_SECS: 1,
  THEME_PING: 0,           // v15b: 0 = the big "Theme: ..." heading is shown ONCE per round and
                           // never re-pinged. Set it to e.g. 30 for the old reminder behaviour.
  // ---- the sidebar ----
  BRUSH_MAX: 9,            // biggest brush / eraser (shop -> Brush, or /brush N)
  DEF_BRUSH: 2,            // what everybody starts with: a 2x2 brush and a 2x2 eraser
  // ---- keeping the arena safe ----
  SHELL_LOCK: true,        // setCantChangeBlockRect(): no player may ever change a block
                           // above the floor or in the slab - the shell cannot be dug out
                           // even in creative (/test lock toggles it)
  SHELL_GUARD: true,       // a slow background scan of the outer shell + roof + slab that
                           // puts back anything an explosion managed to break
  GUARD_READS: 150,        // v24: shell cells read per tick (was 300 - the shell-heal scan was
                           // one of the heaviest things on the tick; 150 = a full lap in ~2 min)
  // ---- things that are not allowed in the arena at all ----
  // explosives are turned off three ways: their crafting recipe is removed for every
  // player, holding one gets the slot cleared, and painting/using one is refused
  BAN_CRAFT_PER_TICK: 30,  // crafting recipes removed per player per tick (join only: the
                           // whole list is gone ~11 s after you join)
  BAN_SWEEP_PER_TICK: 2,   // v24: banned names swept out of an inventory per tick (was 4 - the
                           // instant paths catch a banned item the moment it appears, so the slow
                           // name lap can take twice as long; a lap of all
                           // 1,297 takes ~80 s; the fast paths catch the rest instantly)
  BAN_REMOVE: 9999,        // how many of a banned item removeItemName() tries to take
  BAN_STRIKES: 5,          // strike that kicks: 1 message, 3 teleport home, 5 kick
  BAN_KICK: true,
  // ---- v16: HOTBAR SLOTS 6-10 ARE THE TOOLS AND THEY DO NOT MOVE ----
  // 6 bucket, 7 spade, 8 Sponge, 9 Compass, 10 Gold Clock (indices 5-9). They cannot be dropped,
  // dragged out, swapped into another slot or overwritten by a drag. Slots 1-5 (your paint
  // colours) are free, as is everything below the hotbar.
  LOCK_TOOLS: true,
  LOCK_MSG: 2.5,     // seconds between two "those slots are locked" lines for one player
  // ---- v22: A TOOL IS NOT A PICKAXE ----
  // Slots 6-10 are the tools (6 bucket, 7 spade, 8 Sponge, 9 Compass, 10 Clock). Holding one and
  // swinging at a block used to let creative's own break through on the canvas plane - that break
  // is let through on purpose for a COLOUR, because it is what keeps a held left button streaming
  // (the paint is written straight back on the next tick) - but a tool has no paint to write, so
  // the tool simply punched a hole in the floor, a wall, the slab or the ground under the arena.
  // Now NO tool breaks anything. The one break a tool is still allowed is the Sponge on a pixel of
  // its OWN canvas: that break IS the eraser stroke, and the pixel goes back to the clean floor.
  TOOL_NO_BREAK: true,
  TOOL_BREAK_MSG: 3, // seconds between two "your tool does not break blocks" lines for one player
  // ---- how the ban behaves ----
  // false = REMOVE ON SIGHT (the default): the second a banned item lands in an inventory it is
  //         taken out again and the player gets the "(item) is not allowed in this lobby." line
  // true  = KEEP MODE: the item is allowed to sit there and only its USE is refused (the same
  //         line, plus "...it stays in your inventory, you just cannot use it here.")
  BAN_KEEP: false,
  BAN_SLOTS: 36,           // inventory slots the scan reads
  BAN_SCAN_PER_TICK: 1,    // v24: ...slots per player per tick (was 2; a lap of 36 in ~9 s - the
                           // held slot is still read every single tick, onInventoryUpdated does a
                           // full scan the moment anything moves, so nothing is missed)
  BAN_SCAN_NOW: 0.4,       // seconds between two instant full-inventory scans for one player
  BAN_MSG_RATE: 1.5,       // seconds before the SAME item may be announced again
  BAN_MSG_BURST: 4,        // ...and at most this many "not allowed" lines a second for one player
  // ---- range: bloxd only tells you which block a click hit while you are within
  // arm's reach, so a far click arrives with no block at all. The look-ray below finds
  // the pixel instead: RANGE covers the whole room (and then some).
  RANGE: 512,              // how far the look-ray reaches (blocks)
  RAY_STEP: 0.5,           // sampling step of the near march
  RAY_NEAR: 40,            // precise march before the long jump to the floor plane
  RAY_COOLDOWN: 0.08,      // v24: seconds a ray answer is reused (was 0.12 - fresher aim on
                           // every dab; a drag forces a new aim every tick anyway)
  EYE_H: 1.62,             // eye height, in case the camera API hands back the player's feet
  // ---- spawn: you drop in at the MIDDLE of your own cube, at HALF THE ARENA'S HEIGHT, looking
  //      STRAIGHT DOWN at your canvas (ON SPAWN ONLY - never on the every-tick pull-back, never on
  //      a vote tour, never on /test tp) ----
  SPAWN_CAM: true,         // turn the camera down when a player spawns
  SPAWN_DIR: [0, -1, 0],   // the direction it looks: dead straight down (v16 - no tilt any more)
  SPAWN_H: 25,             // spawn height above the floor = half the 50-block wall height (v16)
  SPAWN_FALL: true,         // you drop from up there onto your canvas - no fall damage for it
  // ---- the little tutorial: 3 short prompts, done in about 13 seconds, in the SMALL on-screen
  //      text (middleTextLower) so it never feels like a wall of headings ----
  TUTORIAL: true,
  TUT_FIRST: 3,            // seconds after joining that prompt 1 starts
  TUT_GAP: 5,              // seconds between prompts -> prompt 3 is gone by ~13-15 s
  TUT_HOLD: 7,             // (kept for reference - the prompts use C.HUD_TUT and a 4 s stay)
  // ---- the BUCKET (slot 6): fill the enclosed region with the colour you last painted ----
  DEF_PAINT: "Black Wool", // the colour the bucket uses before you have painted anything - never
                           // white: white is the floor, a white fill looks like an eraser
  FILL_MAX: 2500,          // most pixels one fill may paint (the whole 50x50 canvas)
  FILL_RUNS: 400,          // most rectangles one fill may write (one per run of the region)
  FILL_COOLDOWN: 0.22,     // v24: seconds between two fills (was 0.35 - a held mouse repeats)
  FLY_NEAR: 3,             // distanceFromAction for the HUD-ish flying texts (near the hotbar)
  // ---- MOUSE (v17): LEFT button = the drag tool, RIGHT button = a normal single action ----
  // LEFT  with a colour  -> paint and keep painting while the button is held (a stroke)
  // LEFT  with the Sponge -> wipe, and keep wiping while the button is held (an eraser stroke)
  // RIGHT with a colour  -> ONE dab on the pixel you are aiming at (a normal click, no stroke)
  // RIGHT with the Sponge -> the next ERASER size (1 -> 2 -> 3 -> 5 -> 7 -> 1, like the spade,
  //                          except nothing in your hotbar changes)
  DAB_MS: 0,               // a right click is ONE dab; bloxd sends one event per click, so this
                           // guard is off by default. (Set it to e.g. 0.06 if a world ever reports
                           // the same right click twice - it then refuses the second one.)
  RIGHT_HOLD: 0.45,        // v24: a right press counts as HELD for this long (was 0.6 - a faster
                           // second dab; one press is still exactly one action)
                           // (one dab, or one eraser step) no matter how many events bloxd streams,
                           // and the real mouse-up (onPlayerClickUp) releases it early.
  MOUSE_LOG: true,         // ...keep the last few mouse events per player for "/test mouse"
  // ---- THE DRAG (v18b): the world paints the stroke ITSELF, every tick, from the look ray. v17/v18
  //      relied on bloxd streaming block breaks while the left button was held, and on some clients
  //      that stream simply never arrives - which is exactly "the drag does not work". Now the press
  //      starts a stroke, the engine's own tick paints it, and the mouse-up (onPlayerClickUp) ends
  //      it, so dragging works no matter what the client sends.
  DRAG_TICK: true,         // drive the stroke from the engine tick
  DRAG_MAX: 8,             // longest a stroke may keep painting if no mouse-up ever arrives (s)
  DRAG_IDLE: 1.0,          // ...and a stroke whose aim has not moved for this long ends itself (a hold
                           // that stands still paints nothing new, so this can never cut a real drag)
  PAINT_LOOK: true,        // the /paint on|off switch exists (paint while you LOOK, no button at all)
  DRAG_LINE: true,         // fill the line between two ticks - a FAST sweep leaves no gaps
  DRAG_LINE_MAX: 64,       // most pixels one tick may fill along that line
  ERASE_SND_MS: 0.22,      // how often ONE eraser stroke may play its wipe sound
  RIGHT_TWIN: true,        // ...and a break that is really the same right press (same pixel, same
                           // press) never wipes with the Sponge - some worlds report one right
                           // click as both a place and a break
  // ---- SPAWN (v17): you are dropped in at the middle of your cube, looking straight down, and
  //      you HOVER there instead of falling. Any movement (or the timeout) gives gravity back.
  HOVER: true,             // hold the player exactly at the spawn point on arrival
  HOVER_SECS: 25,          // longest a hover may last before gravity comes back
  HOVER_MOVE: 1.2,         // blocks of horizontal movement that end the hover
  CREATIVE: true,          // the "creative" client option: infinite blocks + the ability to fly
  FLY_SPEED: 2,            // flySpeedMultiplier while in creative
  // ---- MOBILE (v17): an extra button on the touchscreen that does whatever a RIGHT click does
  //      (spade / eraser size, undo, redo, or a single dab). Desktop players never see it.
  TOUCH_BUTTON: "⬇ ACTION",
  CARD_FALLBACK: 20,       // seconds between chat copies of the sidebar
  // ---- ON-SCREEN TEXT: bloxd has REAL STATIC text - the client options middleTextUpper,
  //      middleTextLower, middleTextTop and crosshairText. A client option stays on the screen
  //      until it is changed, so there is no flying, no typing and nothing to flicker: the game
  //      writes the line once, leaves it up for HUD_STAY seconds, then clears it.
  HUD: true,                     // use the static client-option text (if a world refuses it,
                                 // sendFlyingMiddleMessage is the fallback)
  HUD_BIG: "middleTextUpper",    // the BIG middle line: theme, results, tutorial
  HUD_SMALL: "middleTextLower",  // the small middle line: the bucket's colour, small notices
  HUD_TUT: "middleTextLower",    // the TUTORIAL writes here too - the small line, not a big heading
  HUD_TOP: "middleTextTop",      // the top strip, in line with the FPS counter
  HUD_STAY: 6,                   // seconds a line stays before it is cleared again
  // ---- v23: THE SCREEN TINT (the "tinted hotbar" look) ----
  // Some custom games wash the whole screen - the hotbar included - in one colour, and no texture
  // pack is involved: it is the cameraTint client option, an RGBA overlay drawn over everything the
  // camera sees (HUD included). This is the same idea in colours that suit the arena, and it moves
  // with the phase. It is a WASH, not a filter: TINT_A is tiny, so nothing gets hard to read.
  //   /tint off        = no wash for you
  //   /tint #22d3ee    = your own colour
  //   /tint default    = back to the arena's colours
  // C.TINT: false switches it off for the whole world.
  TINT: true,
  TINT_A: 0.10,            // how strong the wash is (0..1 - 0.10 is a hint, 0.35 is a mood)
  TINT_BUILD: "#22D3EE",   // cool cyan while you paint (the arena's own colour)
  TINT_VOTE: "#F59E0B",    // warm amber while you are judging the rooms
  TINT_RESULT: "#FACC15",  // gold for the results
  TINT_BOOT: "#0E7490",    // a deeper blue while the arena is still building
  // ---- v25: THE HOTBAR ITSELF ----
  // New client option (not in the docs yet): inventoryColourOverride takes a COLOUR and paints the
  // background of that player's hotbar / inventory. Bedwars uses it to colour a hotbar by team; we
  // use it to colour yours by phase - and by your own /hotbar #hex if you pick one. THIS is the
  // real coloured hotbar, not a wash over the camera.
  // The screen wash above is kept as well: if a world has no inventoryColourOverride yet, the wash
  // is what you still see, so there is colour either way.
  HOTBAR: true,            // colour the hotbar / inventory background (needs the new option)
  HOTBAR_MODE: "hex",      // "hex" = "#22d3ee" (every other *ColourOverride option takes a hex
  //                          string, so that is the default here). "rgb" = [0.13, 0.83, 0.93, 1] -
  //                          flip it by hand if the colour does not take. It is also flipped
  //                          automatically the first time the other spelling is the one that works.
  HOTBAR_FALLBACK: true,   // no inventoryColourOverride in this world? then keep the screen wash.
  // ---- COINS: the shop currency. PERSONAL CURRENCY, not an item: bloxd has no currency API and
  //      the economy of a lobby is ours, so this is a number we keep per player (keyed by name,
  //      so it survives a respawn and a rejoin within the same session) and show as text in the
  //      sidebar, in the shop and in a couple of messages. Nothing is ever given as an item.
  COINS: true,
  COIN_LOBBY: 2,           // v15b: +2 coins for every COIN_PERIOD seconds in the lobby (and the
  COIN_PERIOD: 120,        //       ONLY lobby payout - there is no per-minute drip any more)
  PRIZE_MIN: 5,            // v16: a round only pays out if this many players were in the lobby
  COIN_1ST: 20,            // round prizes (1st / 2nd / 3rd)
  COIN_2ND: 15,
  COIN_3RD: 10,
  COIN_MAX: 999999,
  COIN_LOUD_PERIODS: 1,    // every N payouts the +coins is ALSO said in chat (1 = every payout;
                           // the sidebar shows the balance the whole time either way)
  PRICE: 100,              // EVERY priced shop item costs this: walls, floors, trails, cosmetics
  // ---- OWNER / ADMINS: the map + build + test tools are admin-only. The owner (below) always
  //      is; add more names to ADMINS. Everybody else just paints.
  OWNER: "L0ne_Surviv0r",
  ADMINS: [],
  OWNER_COLOUR: "yellow",  // the colour the owner's name + rank are drawn in
  RANK_STYLE: true,        // colour the name and put the rank on the name tag
  // OWNER/ADMIN RANK IN CHAT: bloxd prefixes a chat line with the player's own name and world code
  // cannot change that prefix (the API says so outright). What we CAN do is take the message over:
  // for staff only, the game suppresses bloxd's line and broadcasts its own with the rank in front.
  CHAT_RANK: true,
  // ---- COSMETICS: trails (particles that follow you) + auras (name colour + a glow on the body)
  // v17: the trail options MUST be complete. bloxd's TempParticleSystemOpts wants every field
  // (texture, the lifetimes, the sizes, the powers, gravity, velocityGradients, colorGradients,
  //  blendMode, dir1, dir2, pos1, pos2, manualEmitCount, hideDist). The old call left three of them
  // out, the engine threw, and the try/catch around it swallowed the error - which is exactly why
  // the trails never showed. There is now a presetId fallback AND a visible error report (/test cos).
  TRAIL_EVERY: 0.4,        // seconds between two particle bursts for one player
  TRAIL_COUNT: 12,         // particles per burst (12 x 2.5 a second is still cheap at 16 players)
  TRAIL_HIDE: 80,          // hideDist: a trail is not drawn beyond this many blocks
  COS_REAPPLY: 20,         // seconds between re-applying a player's name colour / leaderboard colour
  AURA_GLOW: true,         // auras also tint the player's body (overlayColour) - visible without particles
  AURA_ALPHA: "59",        // ...the alpha of that tint (hex, "00" = off, "FF" = full colour)
  // v18: THE AURA LIGHT - a coloured light around the player (heldLightColourOverride + range +
  // cone). It is the one cosmetic effect that needs NO particles, so an equipped aura is visible
  // even in a world that refuses particle systems. This is how the owner's other bloxd game does it.
  AURA_LIGHT: true,
  AURA_LIGHT_RANGE: 12,    // how far the aura light reaches (blocks)
  AURA_LIGHT_CONE: 160,    // how wide the beam is (degrees)
  AURA_EVERY: 0.4,         // v18: seconds between an AURA's own particle bursts
  AURA_COUNT: 22,          // ...particles per aura burst
  AURA_SIZE: 0.55,         // ...the base particle size of an aura burst
  // ---- BUY ONCE, WEAR WHENEVER (v17): a shop item you have paid for is yours for the session.
  //      Its tile then says "bought", the button becomes Equip / Unequip and switching costs nothing.
  OWN_FOREVER: true,
  // ---- CLEAN ON SPAWN (v18): the moment you land on your own cube, your canvas is wiped back to
  //      its clean floor. Only a real SPAWN does it (join, respawn, the start of a round) - the
  //      every-tick pull-back and the "you were outside your room" rescue do NOT, so they can
  //      never eat a painting that is in progress.
  CLEAR_ON_SPAWN: true,
  CLEAR_SAY: true,         // ...and say so in chat (only when there was something to wipe)
  // ---- v19: SAVED PLAYER DATA ----
  SAVE_DATA: true,         // remember a player's coins / buys / cosmetics / room style / sizes
  SAVE_KEY: "pac.v1",      // the key it is stored under (change this to start everybody fresh)
  SAVE_EVERY: 20,          // seconds between two automatic saves of one player's data
  SAVE_MIN: 4,             // ...and never write one player's data more than once every N seconds
  // ---- v21: KEEP THE GROUND UNDER THE ARENA ----
  // The slab (White Concrete at F-1) is the arena's floor. UNDER_PROTECT is how many blocks
  // BELOW it nobody may break, place in or blow up, and UNDER_PAD is how far that shield
  // reaches out past the outer walls - so a spawn box, a hub or anything else built down
  // there is safe. The shell guard never reads this band (it only knows the blocks the build
  // engine writes), so whatever is down there is never "repaired" into something else.
  UNDER_PROTECT: 50,       // blocks under the slab that are locked (0 = the slab only)
  UNDER_PAD: 8,            // ...and the shield reaches this far past the outer walls
  // ---- v21: YOUR OWN COSMETICS IN FIRST PERSON ----
  // playParticleEffect's second argument makes bloxd skip ONE player's own client (the docs:
  // "only on clients where that player is not invisible, transparent, or themselves"), so your
  // trail and aura stop being a cloud in front of your crosshair while everybody else still
  // sees them. COS_SELF is how much of your own cosmetics you still get:
  //   1    = every burst, your own view included (the old v20 behaviour)    <-- default (v24)
  //   0.25 = about a quarter of the bursts (a faint hint in first person)
  //   0    = never - third person only (everybody else sees them, you do not)
  // v24: 1 is the default again. At 0.25 so few bursts reached your own screen that the cosmetics
  // read as "not there at all", which is worse than a bit of sparkle in front of the crosshair.
  // /cos off still hides YOURS from your own screen whenever you want, and /test cos forces them.
  COS_SELF: 1
};
// the build the world is running - it is printed in the welcome and by /status, so a stale paste
// (an old file still in F8) is obvious at a glance
const VER = "v25";
// Arena materials: floor = White Wool, walls = Stone, window band = Glass
const FLOOR_BLOCK = "White Wool", WALL_BLOCK = "Stone", WIN_BLOCK = "Glass", GRID_BLOCK = "Light Gray Wool",
      ROOF_BLOCK = "Invisible Solid";
// Build palette given to builders
const PAL = ("White Wool,Black Wool,Gray Wool,Light Gray Wool,Red Wool,Orange Wool," +
"Yellow Wool,Lime Wool,Green Wool,Cyan Wool,Blue Wool,Purple Wool,Magenta Wool," +
"Pink Wool,Brown Wool").split(",");
// The theme list (fandom wiki "Themes")
const WORDS = ("Space,Pirate,Fly,Alien,Robot,Zoo,Camp,Boat,Money,Toilet,Baby,Phone," +
"Library,Motorway,Monkey,Chest,Plane,Ship,Park,Street,Town,Station,Impostor,Bee,Train," +
"Traffic,Rainbow,Treasure,Backpack,Keyboard,Clock,Dog,Cow,Builder").split(",");
// Voting: hold a wool to vote. Hotbar order like the original game.
const VOTE_WOOLS = [
  ["Yellow Wool", 5, "Legendary"],
  ["Purple Wool", 4, "Epic"],
  ["Lime Wool", 3, "Good"],
  ["Green Wool", 2, "Ok"],
  ["Red Wool", 1, "Poop"]
];
// ---- the build hotbar: 5 wool starters, the BUCKET, the SPADE, then the 3 tools ----
// (1-5 wools, 6 bucket, 7 spade, 8 sponge eraser, 9 compass undo, 10 gold clock redo)
// (White Wool is deliberately NOT here: white is the default FLOOR, so painting white looked like
//  nothing happened. These are five colours you can actually see on a white canvas.)
const BUILD_KIT = ["Black Wool", "Red Wool", "Orange Wool", "Yellow Wool", "Blue Wool"];
// ---- THE BUCKET (slot 6) ----
// RIGHT-click / click with it: the ENCLOSED region you point at is flooded with the colour you
// last painted with (st.lastPaint). Just holding it pops a little message next to the hotbar
// saying which colour that is and what a click will do - no click needed to see it.
const BUCKET = "Bucket";
// ---- THE SPADE (slot 7) is the brush-size dial ----
// RIGHT click with it: the spade itself becomes the next tier and your brush follows it.
//   Wood 1x1 -> Stone 2x2 -> Iron 3x3 -> Gold 5x5 -> Diamond 7x7 -> (Wood again)
// Spades are whitelisted (see ALLOW_ITEM), so they are never swept out of an inventory, and a
// left click with one never paints and never digs: it is a dial, not a brush.
const SPADES = [["Wood Spade", 1], ["Stone Spade", 2], ["Iron Spade", 3], ["Gold Spade", 5],
                ["Diamond Spade", 7]];
// the exotic spades are fine to carry too (a creative pick): a right click with one lands you
// on the top of the ladder (Diamond, 7x7) rather than pretending to be a wood spade
const SPADE_HUGE = ["Amethite Spade", "Magmasteel Spade", "Rubellite Spade", "Serpentite Spade"];
// spade name -> the brush size it means (0 = not a spade)
const SPADE_SIZE = (function () {
  const o = {};
  for (let i = 0; i < SPADES.length; i++) o[SPADES[i][0]] = SPADES[i][1];
  for (let i = 0; i < SPADE_HUGE.length; i++) o[SPADE_HUGE[i]] = SPADES[SPADES.length - 1][1];
  return o;
})();
const TOOL_ERASE = "Sponge", TOOL_UNDO = "Compass", TOOL_REDO = "Gold Clock";
// v16: the preset sizes the Brush shop page offers - ONE list for the brush and the eraser
// (1 / 2 / 3 / 5 / 7: exactly the five spade tiers, so a right click on the spade and a tap
//  on a preset tile always land on the same numbers)
const BRUSH_SIZES = [1, 2, 3, 5, 7];
const SLOT_FILL = 5, SLOT_SPADE = 6, SLOT_ERASE = 7, SLOT_UNDO = 8, SLOT_REDO = 9;
const SPADE_LABEL = "BRUSH SIZE - RIGHT click to change it",
      ERASE_LABEL = "ERASER - left click a block to rub it out",
      UNDO_LABEL = "UNDO - click to take back your last stroke",
      REDO_LABEL = "REDO - click to put the last stroke back";
// No block palette menu any more: hold ANY block (creative gives you all of
// them) and that block is your paint colour. The 7 hotbar slots are just your
// favourites, so they never need a shop page.
const VOTE_TIER = {};   // wool -> "LEGENDARY" etc.
// ---- custom room styles (the shop's sidebar categories) ----
// [block it paints, shop title, description] - Custom Walls, like the real game
// v16: no Grass wall and no River (Water) wall any more. The LIST ITSELF is the source of the
// shop keys (wall0..wallN), the selected badge and the wall the room is painted in, so every
// index below this line follows the array automatically - nothing counts rows by hand.
const WALL_STYLES = [
  ["Stone", "Stone", "Stone walls."],
  ["Aspen Wood Planks", "Wood", "Wooden walls."],
  ["Yellow Wool", "Yellow", "Yellow walls."],
  ["Orange Wool", "Orange", "Orange walls."],
  ["Pink Wool", "Pink", "Pink walls."],
  ["Purple Wool", "Purple", "Purple walls."],
  ["Blue Wool", "Blue", "Blue walls."],
  ["Red Wool", "Red", "Red walls."],
  ["White Wool", "White", "White walls."],
  ["Black Wool", "Black", "Black walls."],
  // extra styles so there is more to pick from
  ["Cyan Wool", "Cyan", "Cyan walls."],
  ["Lime Wool", "Lime", "Lime walls."],
  ["Gray Wool", "Gray", "Gray walls."],
  ["Light Gray Wool", "Light Gray", "Light gray walls."],
  ["Brown Wool", "Brown", "Brown walls."],
  ["Magenta Wool", "Magenta", "Magenta walls."],
  ["Green Neon", "Neon", "A glowing wall."],
  ["Snow", "Snowy", "A snowy wall."]
];
// Custom Floors: the real styles first, then extras
const FLOOR_STYLES = [
  ["White Wool", "Default", "The default floor."],
  ["Aspen Wood Planks", "Wooden", "A nice wooden floor."],
  ["Stone Bricks", "Mine", "A cave-inspired floor."],
  ["Water", "River", "A river floor."],
  ["Sand", "Beach", "A beach floor."],
  ["Grass", "Grass", "A grassy floor."],
  ["Stone", "Stone", "A stone floor."],
  ["Snow", "Snowy", "A snowy floor."],
  ["Red Sand", "Desert", "A desert floor."],
  ["Gravel", "Gravel", "A gravel floor."],
  ["Black Concrete", "Modern", "A modern floor."],
  ["Green Neon", "Neon", "A glowing floor."]
];
// ---- COSMETICS (shop page "Cosmetics", 100 coins each, same price as a floor/wall) ----
// A TRAIL is a particle effect that follows you around the arena (texture names are the ones
// api.playParticleEffect takes). Field 5 of every row is the SHOP TILE ICON and must be a real
// bloxd block/item name ("Lime Dye" is not a thing, which is why those tiles used to be blank).
// An AURA is a colour for your name - on the name tag and in the
// lobby leaderboard - plus a star on your tag so it is visible in the game, not only in menus.
const TRAILS = [
  ["trailBubble", "Bubble Trail", "A stream of bubbles follows you", "bubble", "Light Blue Glass"],
  ["trailGlint", "Glint Trail", "Golden sparkles follow you", "glint", "Block of Gold"],
  ["trailCrit", "Spark Trail", "Critical-hit sparks follow you", "critical_hit", "Orange Neon"],
  ["trailSoul", "Soul Trail", "A wispy soul trail follows you", "soul_0", "Light Blue Neon"],
  ["trailPixel", "Pixel Trail", "Little square pixels follow you", "square_particle", "Magenta Neon"]
];
const AURAS = [
  ["auraLime", "Lime Aura", "Your name + tag glow lime", "lime", "Lime Wool"],
  ["auraAqua", "Aqua Aura", "Your name + tag glow aqua", "aqua", "Light Blue Wool"],
  ["auraCyan", "Cyan Aura", "Your name + tag glow cyan", "cyan", "Cyan Wool"],
  ["auraPink", "Pink Aura", "Your name + tag glow pink", "pink", "Pink Wool"],
  ["auraPurple", "Purple Aura", "Your name + tag glow purple", "purple", "Purple Wool"],
  ["auraRed", "Red Aura", "Your name + tag glow red", "red", "Red Wool"],
  ["auraOrange", "Orange Aura", "Your name + tag glow orange", "orange", "Orange Wool"]
];
// v17: the colour of each trail, and the in-engine preset we fall back to if the hand-built
// particle system is refused. Both are keyed by the shop key, so a new trail row only needs
// two more entries here.
const TRAIL_TINT = {
  trailBubble: [150, 205, 255],
  trailGlint: [255, 214, 61],
  trailCrit: [255, 152, 64],
  trailSoul: [178, 232, 255],
  trailPixel: [255, 92, 220]
};
const TRAIL_PRESET = {
  trailBubble: "spawnCaughtMob",
  trailGlint: "boardShopSuccess",
  trailCrit: "stomp",
  trailSoul: "mobDeathSoul",
  trailPixel: "mobSpawnOrb"
};
// the aura colours, as the two things auras use: the entity setting enum (nameColour) and a hex
// for the body glow + the lobby leaderboard. Alpha in the hex keeps the glow soft.
const AURA_HEX = {
  auraLime: "#B8FF5C", auraAqua: "#7DF9FF", auraCyan: "#4DE1FF", auraPink: "#FF8FD1",
  auraPurple: "#C08BFF", auraRed: "#FF7A7A", auraOrange: "#FFB020"
};
const VOTE_NAMES = ["", "Poop", "Ok", "Good", "Epic", "Legendary"];
const VOTE_PTS = {}, VOTE_LABEL = {};
for (let i = 0; i < VOTE_WOOLS.length; i++) {
  VOTE_PTS[VOTE_WOOLS[i][0]] = VOTE_WOOLS[i][1];
  VOTE_LABEL[VOTE_WOOLS[i][0]] = VOTE_WOOLS[i][2];
  VOTE_TIER[VOTE_WOOLS[i][0]] = VOTE_WOOLS[i][2].toUpperCase();
}
// ---------------- v21: THE GROUND UNDER THE ARENA ----------------
// The concrete slab is the arena's floor; everything under it is locked for C.UNDER_PROTECT
// blocks down and C.UNDER_PAD blocks out, so nobody can break it, build in it or blow it up -
// not by hand, not in creative, not with an explosive. The shell GUARD deliberately skips this
// band: it only ever puts back blocks the build engine owns, so a build of yours down there is
// left exactly as you made it.
function underBox() {
  const o = arenaOuter(), pad = Math.max(0, C.UNDER_PAD | 0), deep = Math.max(0, C.UNDER_PROTECT | 0);
  if (!deep) return null;
  return [[o[0] - pad, F - 1 - deep, o[1] - pad], [o[2] + pad, F - 2, o[3] + pad]];
}
function underLock(p) {
  const b = underBox();
  if (!b) return true;
  try { api.setCantChangeBlockRect(p, b[0], b[1]); return true; }
  catch (e) { return false; }
}
// ---------------- THE SHELL IS LOCKED ----------------
// setCantChangeBlockRect() per player: NOTHING above the floor and nothing in the slab can
// ever be changed by a player - not by digging, not in creative, not by an explosion the
// engine attributes to them. The canvas plane (y = F) is deliberately NOT locked: that is
// where the painting happens, and the drag flow needs the client's break to go through.
function shellLock(p) {
  const st = S.players[p];
  if (!st || st.plot < 0) return false;
  const b = bounds(), zL = zLobby();
  let ok = true;
  try { api.setCantChangeBlockRect(p, [b[0], F + 1, zL], [b[2], F + C.WALL_H + 1, b[3]]); }
  catch (e) { ok = false; }
  try { api.setCantChangeBlockRect(p, [b[0], F - 1, b[1]], [b[2], F - 1, b[3]]); }
  catch (e) { ok = false; }
  if (!underLock(p)) ok = false;        // v21: ...and the UNDER_PROTECT blocks below the slab
  st.lockAt = S.t;
  st.lockOK = ok;
  return ok;
}
// ---------------- SHELL GUARD ----------------
// The lock is the wall; this is the mop. A slice at a time it re-reads the outer shell, the
// roof and the slab and puts the right block back, so a hole an explosion did manage to make
// is gone within a lap (about a minute at GUARD_READS 300). It never fights a build, and it
// leaves a player's own custom wall style alone.
const SG = { i: 0, lap: 0, fixed: 0, cells: null, cellsGap: 0, boostUntil: 0 };
// Every wall column of the arena, as a flat index: the outer ring, then each horizontal
// divider (the row walls), then each vertical divider (the column walls). The expected
// block in a column is Stone, or Glass where the plan puts a window band.
function sgGeom() {
  const b = bounds(), zL = zLobby(), p = pitch();
  const W = b[2] - b[0] + 1, D = b[3] - zL + 1;
  // every WALL CELL (x, z) of the arena: the outer ring band, then each row-divider band, then
  // each column-divider band. Bands are C.GAP thick, so this covers both layers of a 2-layer wall
  // (and the list is built once, then reused for every lap).
  const cells = sgCells();
  return { b: b, zL: zL, p: p, W: W, D: D, rw: b[2] - b[0] + 1, rd: b[3] - b[1] + 1,
           rows: rowsN(), cols: cells.length / 2, cells: cells, flat: (b[2] - b[0] + 1) * (b[3] - b[1] + 1) };
}
function sgCells() {
  if (SG.cells && SG.cellsGap === C.GAP) return SG.cells;
  const b = bounds(), zL = zLobby(), p = pitch(), G = C.GAP, out = [];
  const seen = {};                              // "x,z" -> 1: the bands meet at the corners
  const add = function (x, z) {
    if (x < b[0] || x > b[2] || z < zL || z > b[3]) return;
    const k = x + "," + z;
    if (seen[k]) return;
    seen[k] = 1; out.push(x, z);
  };
  for (let k = 0; k < G; k++) {
    for (let x = b[0]; x <= b[2]; x++) { add(x, zL + k); add(x, b[3] - k); }        // south + north
    for (let z = b[1]; z <= b[3] - G; z++) { add(b[0] + k, z); add(b[2] - k, z); }  // west + east
  }
  for (let r = 0; r < rowsN(); r++)
    for (let k = 0; k < G; k++) for (let x = b[0]; x <= b[2]; x++) add(x, b[1] + r * p + k);
  for (let c = 1; c < C.PER_ROW; c++)
    for (let k = 0; k < G; k++) for (let z = b[1]; z <= b[3]; z++) add(b[0] + c * p + k, z);
  SG.cells = out; SG.cellsGap = C.GAP;
  return out;
}
function shellGuard() {
  if (!C.SHELL_GUARD || B.on) return;
  // after a throwable went off, mop fast: the whole shell in seconds instead of minutes
  const boosted = S.t < (SG.boostUntil || 0);
  const g = sgGeom(), roofY = F + C.WALL_H + 1;
  const total = g.cols * C.WALL_H + g.flat + g.flat;
  let budget = boosted ? C.GUARD_READS * 8 : C.GUARD_READS, styled = null;
  while (budget-- > 0) {
    const k = SG.i++;
    if (SG.i >= total) { SG.i = 0; SG.lap++; }
    let x, z, y, want, wall = false;
    if (k < g.cols * C.WALL_H) {
      const ci = (k / C.WALL_H) | 0, r = k - ci * C.WALL_H;
      x = g.cells[ci * 2]; z = g.cells[ci * 2 + 1]; y = F + 1 + r; wall = true;
      want = (C.WIN_ROWS.indexOf(r + 1) >= 0) ? WIN_BLOCK : WALL_BLOCK;
    } else if (k < g.cols * C.WALL_H + g.flat) {
      const q = k - g.cols * C.WALL_H;
      x = g.b[0] + (q % g.rw); z = g.b[1] + ((q / g.rw) | 0); y = roofY;
      want = C.ROOF ? ROOF_BLOCK : "";
    } else {
      const q = k - g.cols * C.WALL_H - g.flat;
      x = g.b[0] + (q % g.rw); z = g.b[1] + ((q / g.rw) | 0); y = F - 1;
      want = C.UNDER_LAYER ? C.UNDER_BLOCK : "";
    }
    if (!want) continue;
    if (styled === null) styled = styledBoxes();
    if (styled.length && inStyled(x, z, styled)) continue;    // that player's own wall style
    let cur = null;
    try { cur = api.getBlock(x, y, z); } catch (e) { continue; }
    if (cur === null || cur === undefined || cur === "Unloaded") continue;
    if (cur !== want) { try { api.setBlock(x, y, z, want); SG.fixed++; } catch (e) {} }
  }
}
// ---------------- THE BAN LIST: nothing usable, nothing that destroys ----------------
// Generated from bloxd's own item list: EVERY non-block item in the game except the three
// this game hands out, PLUS the handful of BLOCKS that still break things (TNT and the bomb
// blocks, the fireball / iceball / toxin-ball blocks, saplings, spawner blocks, lucky blocks,
// spikes and the auto miners). 1,297 names, checked with a substring against one string.
//
// There is NO api call that edits bloxd's creative menu, so a blacklist inside a world can
// never be invisible. What it CAN do is take the item away the moment it appears and say so -
// with the same line bloxd itself uses:
//     [Server] (Diamond Sword) is not allowed in this lobby.
// That is the default (C.BAN_KEEP = false, "remove on sight"). The instant paths:
//   1. picked up                         onPlayerPickedUpItem -> api.removeItemName() straight away
//   2. the inventory changed             onInventoryUpdated -> a full 36-slot scan right now
//                                        (move / swap / chest callbacks do the same, throttled)
//   3. in your hand                      the held slot is read every tick and cleared
//   4. whatever is left                  a background lap of the inventory (2 slots a tick) plus
//                                        a name lap of all 1,297 banned names, 4 a tick
//   5. every way of USING one            onPlayerAttemptAltAction -> "preventAction", the
//                                        charging / throwable callbacks (the projectile is
//                                        despawned on the spot), the paint refusal, and
//                                        onPlayerAttemptCraft -> "preventCraft" + the recipe
//                                        removed for every player (api.removeItemCraftingRecipes)
//   6. no drop ever exists               onPlayerDropItem -> "preventDrop",
//                                        onItemDropCreated -> deleteItemDrop() as the backstop
// With C.BAN_KEEP = true (/test keep) it becomes KEEP MODE: the item is allowed to sit in the
// inventory, only its USE is refused, and the same message is sent.
// Mobs are off at the source as well, so karts / cars / hoverboards / boats / mounts / pets /
// spawn orbs cannot arrive at all:
//   onPlayerAttemptSpawnMob + onWorldAttemptSpawnMob -> "preventSpawn",
//   onPlayerSpawnMob -> despawnMob() as the backstop
// And PvP is off: onPlayerDamagingOtherPlayer -> "preventDamage", onAttemptKillPlayer ->
// "preventDeath".
const ALLOW_ITEM = (function () {
  const o = { "Sponge": 1, "Compass": 1, "Gold Clock": 1, "Bucket": 1 };
  for (let i = 0; i < SPADES.length; i++) o[SPADES[i][0]] = 1;
  for (let i = 0; i < SPADE_HUGE.length; i++) o[SPADE_HUGE[i]] = 1;
  return o;
})();
const BAN_STR =
  "|67 Base Projectile|67 Boosted Projectile|AK-47|AK-47|RequiresAmmo|AWP|AWP|RequiresAmmo|Abyss Carp|Acorn|Acorn Jelly|Aether Minnow|" +
  "Alpha Moon Strongfish|Amethite|Amethite Axe|Amethite Boomerang|Amethite Boots|Amethite Bow|Amethite Chestplate|Amethite Club|Amethite Crossbow|" +
  "Amethite Crossbow Charged|Amethite Dagger|Amethite Fragment|Amethite Gauntlets|Amethite Helmet|Amethite Hoe|Amethite Leggings|Amethite Mace|" +
  "Amethite Pickaxe|Amethite Spade|Amethite Spear|Amethite Sword|Amethite Whip|Ammo|Apple|Armour Lucky Block|Armoured Searobin|Arrow|Arrow of Aura XP|" +
  "Arrow of Brain Rot|Arrow of Defense|Arrow of Double Jump|Arrow of Haste|Arrow of Heat Resistance|Arrow of Instant Damage|Arrow of Instant Healing|" +
  "Arrow of Invisibility|Arrow of Jumping|Arrow of Knockback|Arrow of Milk|Arrow of Mining Yield|Arrow of Poison|Arrow of Regeneration|Arrow of Shield|" +
  "Arrow of Slowness|Arrow of Speed|Arrow of Strength|Arrow of Weakness|Arrow of X-Ray Vision|Artisan Axe|Artisan Shears|Ash Lionfish|Aspen Sapling|" +
  "Astral Boots|Astral Bow|Astral Chestplate|Astral Club|Astral Crossbow|Astral Crossbow Charged|Astral Dagger|Astral Gauntlets|Astral Helmet|" +
  "Astral Leggings|Astral Mace|Astral Shard|Astral Spear|Astral Staff|Astral Sword|Astral Whip|Aura XP Fragment|Aura XP Orb|Aura XP Potion|" +
  "Aura XP Potion II|Auto Miner|Baked Potato|Ball|Bamboo Catfish|Banana|Bandolier|Barefrost Toothfish|Barnaclejaw|Basalt Pipefish|Bear Spawn Orb|" +
  "Bear Spawner Block|Beef Stew|Beetroot|Black Balloon|Black Firecracker|Black Firecracker Pebble|Black Heavy Paintball Gun|Black Ice Rod|Black Kart|" +
  "Black Paint Bow|Black Paintball|Black Paintball Explosive|Black Paintball Explosive Item|Black Paintball Gun|Black Popup Tower|" +
  "Black Quick Paintball Explosive|Black Quick Paintball Explosive Item|Black Seeking Paintball Explosive|Black Seeking Paintball Explosive Item|" +
  "Black Sticky Paintball Explosive|Black Sticky Paintball Explosive Item|Black Wood Boots|Black Wood Chestplate|Black Wood Gauntlets|Black Wood Helmet|" +
  "Black Wood Leggings|Blackfin Icefish|Blackwater Bream|Blackwater Leviathan|Blinding Pebble|Block Destroyer TNT|Block-19|Block-19|RequiresAmmo|" +
  "Blue Balloon|Blue Firecracker|Blue Firecracker Pebble|Blue Heavy Paintball Gun|Blue Kart|Blue Paint Bow|Blue Paintball|Blue Paintball Explosive|" +
  "Blue Paintball Explosive Item|Blue Paintball Gun|Blue Popup Tower|Blue Quick Paintball Explosive|Blue Quick Paintball Explosive Item|" +
  "Blue Seeking Paintball Explosive|Blue Seeking Paintball Explosive Item|Blue Sticky Paintball Explosive|Blue Sticky Paintball Explosive Item|" +
  "Blue Wood Boots|Blue Wood Chestplate|Blue Wood Gauntlets|Blue Wood Helmet|Blue Wood Leggings|Boat|Bombfish|Bone|Bone Meal|Boned Sturgeon|Book|" +
  "Boomerang Fish|Boulder Bass|Bouncy Bomb|Bouncy Bomb Block|Bowl|Bowl of Cranberries|Bowl of Rice|Brain Rot Potion|Bread|Brimstone Spikefish|Brood Sac|" +
  "Brown Balloon|Brown Firecracker|Brown Firecracker Pebble|Brown Heavy Paintball Gun|Brown Kart|Brown Paint Bow|Brown Paintball|" +
  "Brown Paintball Explosive|Brown Paintball Explosive Item|Brown Paintball Gun|Brown Popup Tower|Brown Quick Paintball Explosive|" +
  "Brown Quick Paintball Explosive Item|Brown Seeking Paintball Explosive|Brown Seeking Paintball Explosive Item|Brown Sticky Paintball Explosive|" +
  "Brown Sticky Paintball Explosive Item|Brown Wood Boots|Brown Wood Chestplate|Brown Wood Gauntlets|Brown Wood Helmet|Brown Wood Leggings|Bucket|" +
  "Building Lucky Block|Bull Shark|Bullet|Camel Spawn Orb|Camel Spawner Block|Capitano Grenade|Carbon Rod|Carrot|Caught Fish|Caught Mob 67 Default|" +
  "Caught Mob Bear Default|Caught Mob Bobino_Musculino Default|Caught Mob Camel Brown|Caught Mob Camel Default|Caught Mob Capitano_Explovissimo Default|" +
  "Caught Mob Cave_Golem Corrupted|Caught Mob Cave_Golem Default|Caught Mob Cave_Golem Iron|Caught Mob Cow Cream|Caught Mob Cow Default|" +
  "Caught Mob Crone Default|Caught Mob Deer Default|Caught Mob Diamond_Guardian Default|Caught Mob Draugr_Huntress Chainmail|" +
  "Caught Mob Draugr_Huntress Default|Caught Mob Draugr_Knight Default|Caught Mob Draugr_Reaver Default|Caught Mob Draugr_Skeleton Default|" +
  "Caught Mob Draugr_Warper Default|Caught Mob Draugr_Zombie Corrupted|Caught Mob Draugr_Zombie Corrupted2|Caught Mob Draugr_Zombie Default|" +
  "Caught Mob Draugr_Zombie Flower|Caught Mob Draugr_Zombie Flower2|Caught Mob Draugr_Zombie Longhairchestplate|Caught Mob Draugr_Zombie Longhairclothed|" +
  "Caught Mob Draugr_Zombie Mushroom|Caught Mob Draugr_Zombie Shorthairclothed|Caught Mob Draugr_Zombie Vine|Caught Mob Draugr_Zombie Vine2|" +
  "Caught Mob Frost_Golem Default|Caught Mob Frost_Skeleton Default|Caught Mob Frost_Wraith Default|Caught Mob Frost_Zombie Default|" +
  "Caught Mob Frost_Zombie Longhairchestplate|Caught Mob Frost_Zombie Shorthairclothed|Caught Mob Gold_Guardian Default|" +
  "Caught Mob Gold_Watermelon_Stag Default|Caught Mob Gorilla Default|Caught Mob Horse Black|Caught Mob Horse Brown|Caught Mob Horse Cream|" +
  "Caught Mob Horse Default|Caught Mob Iron_Guardian Default|Caught Mob Magma_Golem Default|Caught Mob Moonstone_Guardian Default|Caught Mob NPC Carmen|" +
  "Caught Mob NPC Default|Caught Mob NPC Emma|Caught Mob NPC Enoch|Caught Mob NPC Imara|Caught Mob NPC Isabel|Caught Mob NPC Leo|Caught Mob NPC Sanjay|" +
  "Caught Mob NPC Sara|Caught Mob Pig Default|Caught Mob Sheep Black|Caught Mob Sheep Blue|Caught Mob Sheep Brown|Caught Mob Sheep Cyan|" +
  "Caught Mob Sheep Default|Caught Mob Sheep Gray|Caught Mob Sheep Green|Caught Mob Sheep Lightblue|Caught Mob Sheep Lightgray|Caught Mob Sheep Lime|" +
  "Caught Mob Sheep Magenta|Caught Mob Sheep Orange|Caught Mob Sheep Pink|Caught Mob Sheep Purple|Caught Mob Sheep Red|Caught Mob Sheep Yellow|" +
  "Caught Mob Slime Default|Caught Mob Spirit_Bear Default|Caught Mob Spirit_Golem Default|Caught Mob Spirit_Gorilla Default|" +
  "Caught Mob Spirit_Stag Default|Caught Mob Spirit_Wolf Default|Caught Mob Stag Default|Caught Mob Stalker Crimson|Caught Mob Stalker Default|" +
  "Caught Mob Stalker Frost|Caught Mob Stalker Void|Caught Mob Wildcat Black|Caught Mob Wildcat Calico|Caught Mob Wildcat Default|" +
  "Caught Mob Wildcat Grey|Caught Mob Wildcat Leopard|Caught Mob Wildcat Siamese|Caught Mob Wildcat Tabby|Caught Mob Wolf Brown|Caught Mob Wolf Default|" +
  "Caught Mob Wolf Grey|Caught Mob Wolf Spectral|Caught Mob Wolf White|Cave Golem Spawn Orb|Cave Golem Spawner Block|Cedar Sapling|Channel Sawfish|" +
  "Chaos Potion|Cheese|Cherry|Cherry Sapling|Chicken|Chili Pepper|Choir Bell|Chunk Map|Cinder Leviathan|Coal|Coastal Mullet|Coconut|Coelacanth|Coleslaw|" +
  "Common Lottery Ticket|Cooked Mutton|Cooked Porkchop|Cooked Venison|Corn|Cornbread|Cotton|Cow Spawn Orb|Cow Spawner Block|Cow's Milk|Cracked Coconut|" +
  "Cracked Rubellite Pickaxe|Crone Spawn Orb|Crone Spawner Block|Crowned Flame Angelfish|Crystalized Wheatfish|Cursed Rod|Cursemetal Boots|" +
  "Cursemetal Chestplate|Cursemetal Gauntlets|Cursemetal Helmet|Cursemetal Leggings|Cyan Balloon|Cyan Firecracker|Cyan Firecracker Pebble|" +
  "Cyan Heavy Paintball Gun|Cyan Kart|Cyan Paint Bow|Cyan Paintball|Cyan Paintball Explosive|Cyan Paintball Explosive Item|Cyan Paintball Gun|" +
  "Cyan Popup Tower|Cyan Quick Paintball Explosive|Cyan Quick Paintball Explosive Item|Cyan Seeking Paintball Explosive|" +
  "Cyan Seeking Paintball Explosive Item|Cyan Sticky Paintball Explosive|Cyan Sticky Paintball Explosive Item|Cyan Wood Boots|Cyan Wood Chestplate|" +
  "Cyan Wood Gauntlets|Cyan Wood Helmet|Cyan Wood Leggings|DMR|DMR|RequiresAmmo|Darter|Date Pudding|Dates|Deagle|Deagle|RequiresAmmo|Deep Sea Rod|" +
  "Deepwater Lanternfish|Deer Spawn Orb|Deer Spawner Block|Defense Potion|Defense Potion II|Diamond|Diamond Axe|Diamond Boomerang|Diamond Boots|" +
  "Diamond Bow|Diamond Chestplate|Diamond Club|Diamond Crossbow|Diamond Crossbow Charged|Diamond Dagger|Diamond Fragment|Diamond Gauntlets|" +
  "Diamond Guardian Spawn Orb|Diamond Guardian Spawner Block|Diamond Hang Glider|Diamond Helmet|Diamond Hoe|Diamond Key|Diamond Leggings|Diamond Mace|" +
  "Diamond Pickaxe|Diamond Spade|Diamond Spear|Diamond Spikes|Diamond Sword|Diamond Whip|Double Barrel|Double Barrel|RequiresAmmo|Double Jump Potion|" +
  "Draugr Huntress Spawn Orb|Draugr Huntress Spawner Block|Draugr Knight Spawn Orb|Draugr Knight Spawner Block|Draugr Reaver Spawn Orb|" +
  "Draugr Reaver Spawner Block|Draugr Rod|Draugr Skeleton Spawn Orb|Draugr Skeleton Spawner Block|Draugr Warper Spawn Orb|Draugr Warper Spawner Block|" +
  "Draugr Zombie Spawn Orb|Draugr Zombie Spawner Block|Driftice Capelin|Driftwood Catfish|Eagle Ray|Egg|Eldertide Leviathan|Electric Eel|Ember Chub|" +
  "Embermark Wrasse|Empty Bottle|Empty Spawner Block|Epic Lottery Ticket|Eviota Vader|FMR|FMR|RequiresAmmo|Fertiliser|Fireball|Fireball Block|" +
  "Firecracker|Firecracker Pebble|Fish Fillet|Fish N Chips|Flashlight|Floor Creator|Flywheel|Food Lucky Block|Frag Grenade|Fried Rice|" +
  "Frost Golem Spawn Orb|Frost Golem Spawner Block|Frost Herring|Frost Rod|Frost Shard|Frost Skeleton Spawn Orb|Frost Skeleton Spawner Block|" +
  "Frost Wolf Eel|Frost Wraith Spawn Orb|Frost Wraith Spawner Block|Frost Zombie Spawn Orb|Frost Zombie Spawner Block|Frostpaint Notie|Frozen Grenadier|" +
  "Fur|Fur Chestplate|GPMG|GPMG|RequiresAmmo|Game Dev Fish|Geo Boots|Geo Bow|Geo Chestplate|Geo Club|Geo Crossbow|Geo Crossbow Charged|Geo Dagger|" +
  "Geo Gauntlets|Geo Helmet|Geo Leggings|Geo Mace|Geo Shard|Geo Spear|Geo Staff|Geo Sword|Geo Whip|Ghost Lucky Block|Giant Grouper|Giant Moray|" +
  "Giant Stingray|Giant Trevally|Glacial Lanternfish|Glacial Silverfish|Glowing Soup|Gold Axe|Gold Bar|Gold Boomerang|Gold Boots|Gold Bow|" +
  "Gold Chestplate|Gold Club|Gold Coin|Gold Crop|Gold Crossbow|Gold Crossbow Charged|Gold Dagger|Gold Fragment|Gold Gauntlets|Gold Guardian Spawn Orb|" +
  "Gold Guardian Spawner Block|Gold Hang Glider|Gold Helmet|Gold Hoe|Gold Key|Gold Leggings|Gold Mace|Gold Melon Slice|Gold Pickaxe|Gold Spade|" +
  "Gold Spear|Gold Spikes|Gold Sword|Gold Watermelon Slice|Gold Watermelon Stag Spawn Orb|Gold Watermelon Stag Spawner Block|Gold Whip|Golden Mahseer|" +
  "Golem Eye|Golem Pickaxe|Gorilla Spawn Orb|Gorilla Spawner Block|Grass Snapper|Gray Balloon|Gray Firecracker|Gray Firecracker Pebble|" +
  "Gray Heavy Paintball Gun|Gray Kart|Gray Paint Bow|Gray Paintball|Gray Paintball Explosive|Gray Paintball Explosive Item|Gray Paintball Gun|" +
  "Gray Popup Tower|Gray Quick Paintball Explosive|Gray Quick Paintball Explosive Item|Gray Seeking Paintball Explosive|" +
  "Gray Seeking Paintball Explosive Item|Gray Sticky Paintball Explosive|Gray Sticky Paintball Explosive Item|Gray Wood Boots|Gray Wood Chestplate|" +
  "Gray Wood Gauntlets|Gray Wood Helmet|Gray Wood Leggings|Green Balloon|Green Firecracker|Green Firecracker Pebble|Green Heavy Paintball Gun|Green Kart|" +
  "Green Paint Bow|Green Paintball|Green Paintball Explosive|Green Paintball Explosive Item|Green Paintball Gun|Green Popup Tower|" +
  "Green Quick Paintball Explosive|Green Quick Paintball Explosive Item|Green Seeking Paintball Explosive|Green Seeking Paintball Explosive Item|" +
  "Green Sticky Paintball Explosive|Green Sticky Paintball Explosive Item|Green Strongfish|Green Wood Boots|Green Wood Chestplate|Green Wood Gauntlets|" +
  "Green Wood Helmet|Green Wood Leggings|Greenfin Loach|Grenade|Grenade Launcher|Gun Lucky Block|Half Full Bowl of Cranberries|Haste Potion|" +
  "Haste Potion II|Hatchetfish|Heat Resistance Potion|Heatwarp Flounder|Horse Spawn Orb|Horse Spawner Block|Hovercraft|Ice Bridge|Ice Spined Notothenia|" +
  "Iceball|Iceball Block|Iceshelf Skate|Icy Sculpin|Instant Damage Potion|Instant Damage Potion II|Instant Healing Potion|Instant Healing Potion II|" +
  "Invisibility Potion|Iron Axe|Iron Bar|Iron Boomerang|Iron Boots|Iron Bow|Iron Chestplate|Iron Club|Iron Crossbow|Iron Crossbow Charged|Iron Dagger|" +
  "Iron Fragment|Iron Gauntlets|Iron Guardian Spawn Orb|Iron Guardian Spawner Block|Iron Hang Glider|Iron Helmet|Iron Hoe|Iron Key|Iron Leggings|" +
  "Iron Mace|Iron Pickaxe|Iron Spade|Iron Spear|Iron Spikes|Iron Sword|Iron Whip|Jump Potion|Jump Potion II|Jungle Rod|Jungle Sapling|Jungle Spinefish|" +
  "Kill Spikes|Kingly Amethite Boots|Kingly Amethite Chestplate|Kingly Amethite Gauntlets|Kingly Amethite Helmet|Kingly Amethite Leggings|" +
  "Kingly Diamond Boots|Kingly Diamond Chestplate|Kingly Diamond Gauntlets|Kingly Diamond Helmet|Kingly Diamond Leggings|Knight Heart|Knight Sword|" +
  "Knockback Potion|Lava Bucket|Lavaflow Trout|Lavawake Slopefish|Leather|Legendary Lottery Ticket|Lettuce|Light Blue Balloon|Light Blue Car|" +
  "Light Blue Firecracker|Light Blue Firecracker Pebble|Light Blue Heavy Paintball Gun|Light Blue Kart|Light Blue Paint Bow|Light Blue Paintball|" +
  "Light Blue Paintball Explosive|Light Blue Paintball Explosive Item|Light Blue Paintball Gun|Light Blue Popup Tower|" +
  "Light Blue Quick Paintball Explosive|Light Blue Quick Paintball Explosive Item|Light Blue Seeking Paintball Explosive|" +
  "Light Blue Seeking Paintball Explosive Item|Light Blue Sticky Paintball Explosive|Light Blue Sticky Paintball Explosive Item|Light Blue Wood Boots|" +
  "Light Blue Wood Chestplate|Light Blue Wood Gauntlets|Light Blue Wood Helmet|Light Blue Wood Leggings|Light Gray Balloon|Light Gray Firecracker|" +
  "Light Gray Firecracker Pebble|Light Gray Heavy Paintball Gun|Light Gray Kart|Light Gray Paint Bow|Light Gray Paintball|Light Gray Paintball Explosive|" +
  "Light Gray Paintball Explosive Item|Light Gray Paintball Gun|Light Gray Popup Tower|Light Gray Quick Paintball Explosive|" +
  "Light Gray Quick Paintball Explosive Item|Light Gray Seeking Paintball Explosive|Light Gray Seeking Paintball Explosive Item|" +
  "Light Gray Sticky Paintball Explosive|Light Gray Sticky Paintball Explosive Item|Light Gray Wood Boots|Light Gray Wood Chestplate|" +
  "Light Gray Wood Gauntlets|Light Gray Wood Helmet|Light Gray Wood Leggings|Lime Balloon|Lime Firecracker|Lime Firecracker Pebble|" +
  "Lime Heavy Paintball Gun|Lime Kart|Lime Paint Bow|Lime Paintball|Lime Paintball Explosive|Lime Paintball Explosive Item|Lime Paintball Gun|" +
  "Lime Popup Tower|Lime Quick Paintball Explosive|Lime Quick Paintball Explosive Item|Lime Seeking Paintball Explosive|" +
  "Lime Seeking Paintball Explosive Item|Lime Sticky Paintball Explosive|Lime Sticky Paintball Explosive Item|Lime Wood Boots|Lime Wood Chestplate|" +
  "Lime Wood Gauntlets|Lime Wood Helmet|Lime Wood Leggings|Lucky Armour Upgrade|Lucky Block|Lucky Bomb|Lucky Clover|Lucky Rod|Lucky Sword Upgrade|" +
  "Lucky Tools Upgrade|Lunite|Lunite Auto Miner|M16|M16|RequiresAmmo|M1911|M1911|RequiresAmmo|MP40|MP40|RequiresAmmo|Magenta Balloon|Magenta Firecracker|" +
  "Magenta Firecracker Pebble|Magenta Heavy Paintball Gun|Magenta Kart|Magenta Paint Bow|Magenta Paintball|Magenta Paintball Explosive|" +
  "Magenta Paintball Explosive Item|Magenta Paintball Gun|Magenta Popup Tower|Magenta Quick Paintball Explosive|Magenta Quick Paintball Explosive Item|" +
  "Magenta Seeking Paintball Explosive|Magenta Seeking Paintball Explosive Item|Magenta Sticky Paintball Explosive|" +
  "Magenta Sticky Paintball Explosive Item|Magenta Wood Boots|Magenta Wood Chestplate|Magenta Wood Gauntlets|Magenta Wood Helmet|Magenta Wood Leggings|" +
  "Magma Golem Spawn Orb|Magma Golem Spawner Block|Magma Sardinella|Magma Trout|Magmasteel|Magmasteel Axe|Magmasteel Boomerang|Magmasteel Boots|" +
  "Magmasteel Bow|Magmasteel Chestplate|Magmasteel Club|Magmasteel Crossbow|Magmasteel Crossbow Charged|Magmasteel Dagger|Magmasteel Fragment|" +
  "Magmasteel Gauntlets|Magmasteel Helmet|Magmasteel Hoe|Magmasteel Leggings|Magmasteel Mace|Magmasteel Pickaxe|Magmasteel Spade|Magmasteel Spear|" +
  "Magmasteel Sword|Magmasteel Whip|Mangler Catfish|Mango|Mango Sapling|Mangrove Herring|Maple Planks Bridge|Maple Sapling|Marbled Moray Cod|Master Rod|" +
  "Meaty Bone|Medkit|Melon Slice|Messy Stone Bridge|Military Boots|Military Chestplate|Military Gauntlets|Military Helmet|Military Leggings|Milk Potion|" +
  "Mini Izu|Mini Izu|RequiresAmmo|Minigun|Minigun|RequiresAmmo|Mining Grenade|Mining Helmet|Mining Yield Potion|Mining Yield Potion II|Mireback Carp|" +
  "Mob Catcher|Molten Cog|Molten Lotella Cod|Molten Magma Rod|Moon Strongfish|Moonfish|Moonlit Boomerang Fish|Moonstone|Moonstone Axe|" +
  "Moonstone Boomerang|Moonstone Club|Moonstone Dagger|Moonstone Explosive|Moonstone Fragment|Moonstone Guardian Spawn Orb|" +
  "Moonstone Guardian Spawner Block|Moonstone Mace|Moonstone Orb|Moonstone Pickaxe|Moonstone Pupfish|Moonstone Remote|Moonstone Remote Explosive|" +
  "Moonstone Spear|Moonstone Whip|Mossback Arapaima|Mudbelly Tilapia|Mudline Perch|Murk Stingray|Murkborne Ray|Mushroom Soup|Mythic Rod|Name Tag|" +
  "Nearly Full Bowl of Cranberries|Needlefish|Night Vision Soup|Nomai Moray|Northern Wolffish|Oarfish|Oats|Obby RPG|Obsidian Boat|Obsidian Rod|" +
  "Off Roader|Omelette|One Shot Pistol|One Shot Pistol|RequiresAmmo|Onion|Orange Balloon|Orange Firecracker|Orange Firecracker Pebble|" +
  "Orange Heavy Paintball Gun|Orange Kart|Orange Paint Bow|Orange Paintball|Orange Paintball Explosive|Orange Paintball Explosive Item|" +
  "Orange Paintball Gun|Orange Popup Tower|Orange Quick Paintball Explosive|Orange Quick Paintball Explosive Item|Orange Seeking Paintball Explosive|" +
  "Orange Seeking Paintball Explosive Item|Orange Sticky Paintball Explosive|Orange Sticky Paintball Explosive Item|Orange Wood Boots|" +
  "Orange Wood Chestplate|Orange Wood Gauntlets|Orange Wood Helmet|Orange Wood Leggings|Paleice Rockcod|Palm Sapling|Partially Full Bowl of Cranberries|" +
  "Pear|Pear Sapling|Pearlescent Moonfish|Pebble|Permafrost Halibut|Pet Lucky Block|Pig Spawn Orb|Pig Spawner Block|Pine Sapling|Pink Balloon|" +
  "Pink Firecracker|Pink Firecracker Pebble|Pink Heavy Paintball Gun|Pink Kart|Pink Paint Bow|Pink Paintball|Pink Paintball Explosive|" +
  "Pink Paintball Explosive Item|Pink Paintball Gun|Pink Popup Tower|Pink Quick Paintball Explosive|Pink Quick Paintball Explosive Item|" +
  "Pink Seeking Paintball Explosive|Pink Seeking Paintball Explosive Item|Pink Sticky Paintball Explosive|Pink Sticky Paintball Explosive Item|" +
  "Pink Wood Boots|Pink Wood Chestplate|Pink Wood Gauntlets|Pink Wood Helmet|Pink Wood Leggings|Pithead|Plum|Plum Sapling|Poison Potion|Poison Potion II|" +
  "Polarflash Electron|Poop|Porridge|Potion Lucky Block|Pumpkin Pie|Purple Balloon|Purple Firecracker|Purple Firecracker Pebble|" +
  "Purple Heavy Paintball Gun|Purple Kart|Purple Paint Bow|Purple Paintball|Purple Paintball Explosive|Purple Paintball Explosive Item|" +
  "Purple Paintball Gun|Purple Popup Tower|Purple Quick Paintball Explosive|Purple Quick Paintball Explosive Item|Purple Seeking Paintball Explosive|" +
  "Purple Seeking Paintball Explosive Item|Purple Sticky Paintball Explosive|Purple Sticky Paintball Explosive Item|Purple Wood Boots|" +
  "Purple Wood Chestplate|Purple Wood Gauntlets|Purple Wood Helmet|Purple Wood Leggings|Pyroclast Eel|Pyroscale Grouper|RPG|Radiant Spark|" +
  "Rainbow Firecracker|Rainbow Firecracker Pebble|Rainbow Guppy|Rare Armour Lucky Block|Rare Building Lucky Block|Rare Food Lucky Block|" +
  "Rare Lottery Ticket|Rare Lucky Block|Rare Potion Lucky Block|Rare Tools Lucky Block|Rare Weapon Lucky Block|Raw Beef|Raw Gold|Raw Iron|Raw Mutton|" +
  "Raw Porkchop|Raw Potato|Raw Venison|Red Balloon|Red Cabbage|Red Firecracker|Red Firecracker Pebble|Red Heavy Paintball Gun|Red Kart|Red Paint Bow|" +
  "Red Paintball|Red Paintball Explosive|Red Paintball Explosive Item|Red Paintball Gun|Red Popup Tower|Red Pyreside|Red Quick Paintball Explosive|" +
  "Red Quick Paintball Explosive Item|Red Seeking Paintball Explosive|Red Seeking Paintball Explosive Item|Red Snapper|Red Sticky Paintball Explosive|" +
  "Red Sticky Paintball Explosive Item|Red Strongfish|Red Wood Boots|Red Wood Chestplate|Red Wood Gauntlets|Red Wood Helmet|Red Wood Leggings|" +
  "Reedglass Minnow|Reef Sardine|Regeneration Potion|Regeneration Potion II|Reinforced Ball|Reinforced Pebble|Rimesnouted Lancetfish|Roast Dinner|" +
  "Root Flounder|Root Perch|Rotslab Eel|Rotten Brain|Rotten Flesh|Rubellite|Rubellite Axe|Rubellite Boomerang|Rubellite Boots|Rubellite Bow|" +
  "Rubellite Chestplate|Rubellite Club|Rubellite Crossbow|Rubellite Crossbow Charged|Rubellite Dagger|Rubellite Fragment|Rubellite Gauntlets|" +
  "Rubellite Helmet|Rubellite Hoe|Rubellite Leggings|Rubellite Mace|Rubellite Pickaxe|Rubellite Spade|Rubellite Spear|Rubellite Sword|Rubellite Whip|" +
  "Rust Scad|Rusty Rod|SKAR|SKAR|RequiresAmmo|Saddle|Salad|Sandbelly Piranha|Sanguine Boots|Sanguine Bow|Sanguine Chestplate|Sanguine Club|" +
  "Sanguine Crossbow|Sanguine Crossbow Charged|Sanguine Dagger|Sanguine Gauntlets|Sanguine Helmet|Sanguine Leggings|Sanguine Mace|Sanguine Shard|" +
  "Sanguine Spear|Sanguine Staff|Sanguine Sword|Sanguine Whip|Scatter Pellet|Scorched Sunfish|Scored Dace|Seahorse|Serpentite|Serpentite Axe|" +
  "Serpentite Boomerang|Serpentite Boots|Serpentite Bow|Serpentite Chestplate|Serpentite Club|Serpentite Crossbow|Serpentite Crossbow Charged|" +
  "Serpentite Dagger|Serpentite Fragment|Serpentite Gauntlets|Serpentite Helmet|Serpentite Hoe|Serpentite Leggings|Serpentite Mace|Serpentite Pickaxe|" +
  "Serpentite Spade|Serpentite Spear|Serpentite Sword|Serpentite Whip|Shadeback Ray|Shadow Darter|Shears|Sheep Spawn Orb|Sheep Spawner Block|" +
  "Sheep's Milk|Shield Potion|Shield Potion II|Siege Core|Silver Dragonfish|Slime Spawn Orb|Slime Spawner Block|Slowness Potion|Slowness Potion II|" +
  "Smoke Grenade|Snakehead|Snow Haddock|Snowball|Snowball Launcher|Snowdash|Spectral Boots|Spectral Bow|Spectral Chestplate|Spectral Club|" +
  "Spectral Crossbow|Spectral Crossbow Charged|Spectral Dagger|Spectral Gauntlets|Spectral Helmet|Spectral Leggings|Spectral Mace|Spectral Sapling|" +
  "Spectral Shard|Spectral Spear|Spectral Staff|Spectral Sword|Spectral Whip|Speed Potion|Speed Potion II|Speed Rod|Spiked Boots|" +
  "Spined Stickleback|Spirit Bear Spawn Orb|Spirit Bear Spawner Block|Spirit Golem Spawn Orb|Spirit Golem Spawner Block|Spirit Gorilla Spawn Orb|" +
  "Spirit Gorilla Spawner Block|Spirit Saddle|Spirit Stag Spawn Orb|Spirit Stag Spawner Block|Spirit Wolf Spawn Orb|Spirit Wolf Spawner Block|" +
  "Splash Aura XP Potion|Splash Aura XP Potion II|Splash Brain Rot Potion|Splash Defense Potion|Splash Defense Potion II|Splash Double Jump Potion|" +
  "Splash Haste Potion|Splash Haste Potion II|Splash Heat Resistance Potion|Splash Instant Damage Potion|Splash Instant Damage Potion II|" +
  "Splash Instant Healing Potion|Splash Instant Healing Potion II|Splash Invisibility Potion|Splash Jump Potion|Splash Jump Potion II|" +
  "Splash Knockback Potion|Splash Knockback Potion II|Splash Milk Potion|Splash Mining Yield Potion|Splash Mining Yield Potion II|Splash Poison Potion|" +
  "Splash Poison Potion II|Splash Regeneration Potion|Splash Regeneration Potion II|Splash Shield Potion|Splash Shield Potion II|Splash Slowness Potion|" +
  "Splash Slowness Potion II|Splash Speed Potion|Splash Speed Potion II|Splash Strength Potion|Splash Strength Potion II|Splash Weakness Potion|" +
  "Splash Weakness Potion II|Splash X-Ray Vision Potion|Stag Spawn Orb|Stag Spawner Block|Stalker Spawn Orb|Stalker Spawner Block|Steak|Stick|Stone Axe|" +
  "Stone Boomerang|Stone Bow|Stone Club|Stone Crossbow|Stone Crossbow Charged|Stone Dagger|Stone Grouper|Stone Hoe|Stone Key|Stone Mace|Stone Pickaxe|" +
  "Stone Spade|Stone Spear|Stone Spikes|Stone Sword|Stone Whip|Strength Potion|Strength Potion II|Striker-12|Striker-12|RequiresAmmo|Stuffed Pepper|" +
  "Sturdy Rod|Sumpback Carp|Sunset Minnow|Super Armour Lucky Block|Super Building Lucky Block|Super Food Lucky Block|Super Lucky Block|" +
  "Super Potion Lucky Block|Super RPG|Super Tools Lucky Block|Super Weapon Lucky Block|Sushi|Swap Orb|TAR-21|TAR-21|RequiresAmmo|Tangle Resistant Rod|" +
  "Tarpon|Teleport Heart|Teleportation Potion|Threadfin Bream|Timed Spike Bomb|Timed Spike Bomb Block|Timed Spike Bomb Block|Flashing|Tomato|" +
  "Tools Lucky Block|Toxin Ball|Toxin Ball Block|Tri-Pointed Needlefish|Truffle|Truffle Oil|Ultra Lucky Block|Uncommon Lottery Ticket|Unlucky Bomb|" +
  "Updraft|VSR|VSR|RequiresAmmo|Vegetable Soup|Void Net|Volcanic Catfish|Volcanic Semperi|Water Bottle|Water Bucket|Watermelon Slice|Weakness Potion|" +
  "Weakness Potion II|Weapon Lucky Block|Wheatfish|White Balloon|White Firecracker|White Firecracker Pebble|White Heavy Paintball Gun|White Kart|" +
  "White Paint Bow|White Paintball|White Paintball Explosive|White Paintball Explosive Item|White Paintball Gun|White Popup Tower|" +
  "White Quick Paintball Explosive|White Quick Paintball Explosive Item|White Seeking Paintball Explosive|White Seeking Paintball Explosive Item|" +
  "White Sticky Paintball Explosive|White Sticky Paintball Explosive Item|White Wood Boots|White Wood Chestplate|White Wood Gauntlets|White Wood Helmet|" +
  "White Wood Leggings|Wildcat Spawn Orb|Wildcat Spawner Block|Wolf Spawn Orb|Wolf Spawner Block|Wood Axe|Wood Boomerang|Wood Boots|Wood Bow|" +
  "Wood Chestplate|Wood Clock|Wood Club|Wood Crossbow|Wood Crossbow Charged|Wood Dagger|Wood Gauntlets|Wood Hang Glider|Wood Helmet|Wood Hoe|" +
  "Wood Leggings|Wood Mace|Wood Pickaxe|Wood Spade|Wood Spear|Wood Spikes|Wood Sword|Wood Whip|Wooden Key|WorldBuilder Wand|X-Ray Vision Potion|" +
  "Yellow Balloon|Yellow Firecracker|Yellow Firecracker Pebble|Yellow Heavy Paintball Gun|Yellow Kart|Yellow Paint Bow|Yellow Paintball|" +
  "Yellow Paintball Explosive|Yellow Paintball Explosive Item|Yellow Paintball Gun|Yellow Popup Tower|Yellow Quick Paintball Explosive|" +
  "Yellow Quick Paintball Explosive Item|Yellow Seeking Paintball Explosive|Yellow Seeking Paintball Explosive Item|Yellow Sticky Paintball Explosive|" +
  "Yellow Sticky Paintball Explosive Item|Yellow Wood Boots|Yellow Wood Chestplate|Yellow Wood Gauntlets|Yellow Wood Helmet|Yellow Wood Leggings|" +
  "Yoghurt Pot|" +
  // ---- v19: every POD (all colours) ----
  "Red Pod|Orange Pod|Yellow Pod|Lime Pod|Green Pod|Cyan Pod|Blue Pod|Light Blue Pod|Pink Pod|" +
  "Magenta Pod|Purple Pod|Brown Pod|White Pod|Light Gray Pod|Gray Pod|Black Pod|Leaf Pod|" +
  // ---- v19: every SEED ----
  "Wheat Seeds|Banana Seeds|Melon Seeds|Watermelon Seeds|Pumpkin Seeds|Cotton Seeds|Corn Seeds|" +
  "Chili Pepper Seeds|Carrot Seeds|Potato Seeds|Beetroot Seeds|Rice Seeds|Rice (Seed)|" +
  "Cranberries|Cranberry Seeds|Seeds|" +
  // ---- v19: every PROTECTOR (personal, tribe and faction) ----
  "Protector|Tribe Protector|Faction Protector|";
// counted from the list above, so adding a name can never leave this number lying
const BAN_N = (function () { let n = 0; const a = BAN_STR.split("|"); for (let i = 0; i < a.length; i++) if (a[i]) n++; return n; })();
// a safety net for anything newer than this list
const BAN_TOKENS = ["bomb", "tnt", "explosive", "fireball", "iceball", "sapling", "grenade", "spawner",
                    "miner", "toxin ball", "paintball", " launcher", "rpg", "kart", "rocket", "nuke",
                    "warhead", "dynamite", "cannon", "mortar", "gun", "sniper", " crossbow", " sword",
                    // v19: EVERY pod (all 16 colours), EVERY seed and EVERY protector - one rule
                    // per family instead of one line per name, so a new colour pod is covered too
                    "pod", "seed", "protector"];
function banBase(name) { const x = String(name); const k = x.indexOf("|"); return k > 0 ? x.slice(0, k) : x; }
function isBanned(name) {
  if (!name) return false;
  const n = banBase(name);
  if (ALLOW_ITEM[n]) return false;
  if (BAN_STR.indexOf("|" + n + "|") >= 0) return true;
  const low = n.toLowerCase();
  for (let i = 0; i < BAN_TOKENS.length; i++) if (low.indexOf(BAN_TOKENS[i]) >= 0) return true;
  return false;
}
// strip every banned recipe from a player's crafting menu (a few per tick, join only)
function banCraft(p) {
  if (!S.craftI) S.craftI = {};
  if (S.craftI[p] === -1) return true;
  let i = S.craftI[p] | 0;
  let n = 0;
  while (i < BAN_SWEEP.length && n < C.BAN_CRAFT_PER_TICK) {
    try { api.removeItemCraftingRecipes(p, BAN_SWEEP[i]); } catch (e) {}
    i++; n++;
  }
  S.craftI[p] = i >= BAN_SWEEP.length ? -1 : i;
  if (S.craftI[p] === -1) {
    say(p, C.BAN_KEEP
      ? "Weapons, explosives, karts and potions are off - they can sit in your inventory, they just cannot be used here."
      : "Weapons, explosives, karts and potions are off - anything of the sort is taken out of your inventory the moment it appears.", "gray");
  }
  return S.craftI[p] === -1;
}
// the names, one lap of them at a time, straight out of the inventory
// the sweep never touches an allowed name: the spades + the three tools stay in inventories.
// (isBanned() already says no to them - this keeps removeItemName() from being asked at all)
const BAN_SWEEP = (function () {
  const a = BAN_STR.split("|"), out = [];
  for (let i = 0; i < a.length; i++) if (a[i] && !ALLOW_ITEM[a[i]]) out.push(a[i]);
  return out;
})();
function banSweep(p) {
  if (!S.swI) S.swI = {};
  const st = S.players[p];
  // v24: the name lap is a BACKSTOP, not the main defence - the held slot is read every tick, and
  // a pickup or any inventory change runs a full scan immediately. Once a player has been clean
  // for C.BAN_SWEEP_SLEEP seconds it therefore sleeps for that long at a time instead of spending
  // API calls every single tick for ever. Anything taken away anywhere wakes it up again.
  if (st && C.BAN_SWEEP_SLEEP > 0) {
    if (st.swSleep && S.t < st.swSleep) return 0;
    st.swSleep = 0;
  }
  let i = S.swI[p] | 0, n = 0;
  while (i < BAN_SWEEP.length && n < C.BAN_SWEEP_PER_TICK) {
    try { api.removeItemName(p, BAN_SWEEP[i], C.BAN_REMOVE); } catch (e) {}
    i++; n++;
  }
  if (i >= BAN_SWEEP.length) {                          // a lap finished
    S.swI[p] = 0;                                       // and round again: a slow lap for ever
    if (st && C.BAN_SWEEP_SLEEP > 0 && S.t - (st.swLast || 0) > C.BAN_SWEEP_SLEEP) st.swSleep = S.t + C.BAN_SWEEP_SLEEP;
  } else S.swI[p] = i;
}
// ---------------- THE TUTORIAL: three prompts, once, a few seconds apart ----------------
// Short on purpose: what to click, what the hotbar does, and what happens when the timer ends.
// [text, chat colour, on-screen colour]: every prompt has its OWN bright colour, and each one is
// written to the static middle text (hudText) so it cannot be missed against the arena.
const TUT = [
  ["\uD83C\uDFA8 Aim at your floor and CLICK to paint.", "aqua", "#67E8F9"],
  ["\uD83E\uDDF9 1-5 colours \u00B7 6 bucket fills \u00B7 7 spade = brush size", "lime", "#A3E635"],
  ["\uD83D\uDDF3\uFE0F Timer ends \u2192 HOLD a wool on each canvas to rate it.", "gold", "#F0ABFC"]
];
function tutStart(p, reset) {
  const st = pl(p);
  if (reset) st.tut = 0;        // (no hudClear: the next line simply REPLACES the last one, so
                                //  wiping the screen here would blink away the welcome theme)
  if (st.tut === undefined) st.tut = 0;
  if (reset || !(st.tutAt > S.t)) st.tutAt = S.t + C.TUT_FIRST;
  return st.tut;
}
function tutTick() {
  if (!C.TUTORIAL) return;
  for (let i = 0; i < S.order.length; i++) {
    const p = S.order[i], st = S.players[p];
    if (!st || st.plot < 0) continue;
    if (st.tutAt === undefined || st.tut === undefined) { tutStart(p, false); continue; }
    if (st.tut >= TUT.length) continue;
    if (S.t < st.tutAt) continue;
    const q = TUT[st.tut];
    say(p, q[0], q[1]);
    // the SMALL static line, not the big heading: a short note in its own colour for ~4 s
    hudText(p, C.HUD_TUT, q[0], q[2], Math.max(4, C.TUT_GAP - 1));
    st.tut++;
    st.tutAt = S.t + C.TUT_GAP;
  }
}
// ---------------- THE BUCKET: fill the enclosed region with the last colour ----------------
// block name -> hex, so the little message can show a colour swatch (unknown blocks just get the
// name, no swatch)
const PAINT_HEX = {
  "White Wool": "#F9FFFE", "Light Gray Wool": "#9D9D97", "Gray Wool": "#474F52", "Black Wool": "#1D1D21",
  "Brown Wool": "#835432", "Red Wool": "#B02E26", "Orange Wool": "#F9801D", "Yellow Wool": "#FED83D",
  "Lime Wool": "#80C71F", "Green Wool": "#5E7C16", "Cyan Wool": "#169C9C", "Light Blue Wool": "#3AB3DA",
  "Blue Wool": "#3C44AA", "Purple Wool": "#8932B8", "Magenta Wool": "#C74EBD", "Pink Wool": "#F38BAA",
  "Stone": "#7A7A7A", "Glass": "#C8E5FF", "Grass": "#6A9C3A", "Aspen Wood Planks": "#B08B5A",
  "White Concrete": "#CFD5D6", "Black Concrete": "#1A1A1A", "Gray Concrete": "#7D7D73",
  "Invisible Solid": "#DCEBFF", "Sand": "#DBD3A0", "Snow": "#F0FAFA", "Obsidian": "#14121F"
};
function hexOf(n) { return PAINT_HEX[n] || "#FFFFFF"; }
// "this is the colour the bucket will use, and this is what a click does" - shown the moment the
// bucket is in your hand (flying text, next to the hotbar)
function fillHint(p) {
  const st = pl(p), c = st.lastPaint || C.DEF_PAINT;
  const hex = PAINT_HEX[c];
  const parts = [];
  // v18: EVERY part of this line is coloured now - the label is gold, the block name wears its own
  // paint colour and the explanation is a warm gold instead of the old grey, so nothing on the line
  // reads as "uncoloured text" any more.
  if (hex) parts.push({ str: "\u25A0 ", style: { color: hex, fontWeight: "bold" } });
  parts.push({ str: "FILL: ", style: { color: "#FFD83D", fontWeight: "bold" } });
  parts.push({ str: c, style: { color: hex || "#FFFFFF", fontWeight: "bold" } });
  parts.push({ str: " - this colour fills the enclosed spot", style: { color: "#FFE9A8" } });
  flyNear(p, parts);
  return c;
}
// ---------------- THE BAN, ON SIGHT ----------------
// the line bloxd itself sends for a blocked item in a lobby ("[Server] (item) is not allowed
// in this lobby.") - and, in keep mode, the same line plus where the item goes
function banMsg(n, kept) {
  return "\u26D4 (" + n + ") is not allowed in this lobby" +
         (kept ? " - it stays in your inventory, you just cannot use it here." : ".");
}
// where the plain Bucket sits in a player's hotbar right now (0-based, -1 = it is not there)
function bucketAt(p) {
  for (let i = 0; i < C.BAN_SLOTS; i++) {
    try { const it = api.getItemSlot(p, i); if (it && banBase(it.name) === BUCKET) return i; } catch (e) {}
  }
  return -1;
}
// one line per item: the window is per item NAME (not per player), so a removal is never
// swallowed by the message about a different item - only by another message about the SAME one.
// st.burst caps a flood: at most C.BAN_MSG_BURST lines a second for one player.
function banSay(p, n) {
  const st = pl(p);
  if (!S.banSayAt) S.banSayAt = {};
  const k = p + "|" + banBase(n);
  if (S.t - (S.banSayAt[k] || -99) < C.BAN_MSG_RATE) return false;
  if (S.t - (st.burstAt || -99) >= 1) { st.burstAt = S.t; st.burst = 0; }
  if ((st.burst | 0) >= C.BAN_MSG_BURST) return false;
  st.burst = (st.burst | 0) + 1;
  S.banSayAt[k] = S.t;
  say(p, banMsg(n, C.BAN_KEEP), C.BAN_KEEP ? "yellow" : "red");
  // "(Water Bucket) is not allowed" is NOT the fill tool: the plain Bucket is whitelisted - say it
  if (banBase(n) !== BUCKET && String(n).toLowerCase().indexOf("bucket") >= 0) {
    say(p, "the plain Bucket is the fill tool (hotbar slot " + (SLOT_FILL + 1) + ") - that one is whitelisted and is never taken.", "gray");
  }
  return true;
}
// "tell the player about this item, once": the held item, the inventory scan and the selected
// slot all go through here, so an item is announced exactly once - and never taken away.
// If the message rate limit swallows it the note is simply tried again later.
function banNote(p, n) {
  if (!S.banSeen) S.banSeen = {};
  const k = p + "|" + banBase(n);
  if (S.banSeen[k]) return false;
  if (!banSay(p, n)) return false;
  S.banSeen[k] = 1;
  return true;
}
// the item in your hand right now, checked every tick: in remove-on-sight mode it is gone
// before you can use it, in keep mode you are just told about it
function banHeld(p) {
  const n = heldName(p);
  if (!n || !isBanned(n)) return "";
  if (C.BAN_KEEP) banNote(p, n);
  else {
    let slot = 0;
    try { slot = api.getSelectedInventorySlotI(p); } catch (e) { slot = 0; }
    banTake(p, n, slot);
  }
  return n;
}
// TAKE IT AWAY NOW and say the line. The slot (when we know it) is cleared as well, so nothing
// is ever left behind for even one tick.
function banTake(p, n, slot) {
  const name = (n && isBanned(n)) ? n : heldName(p);
  if (!name || !isBanned(name)) return false;
  try { api.removeItemName(p, name, C.BAN_REMOVE); } catch (e) {}
  if (slot === undefined || slot === null) {
    let sl = 0;
    try { sl = api.getSelectedInventorySlotI(p); } catch (e) { sl = 0; }
    slot = sl;
  }
  try { api.setItemSlot(p, slot, "Air", -1); } catch (e) {}
  banSay(p, name);
  const stW = S.players[p];                             // v24: wake the slow name lap back up
  if (stW) { stW.swLast = S.t; stW.swSleep = 0; }
  return true;
}
// the background look at the inventory: two slots a tick - and in remove-on-sight mode whatever
// it finds goes out with the same line
function banScan(p) {
  const st = S.players[p];
  if (!st) return 0;
  if (!S.banSeen) S.banSeen = {};
  let i = st.scanI | 0, n = 0, told = 0;
  while (i < C.BAN_SLOTS && n < C.BAN_SCAN_PER_TICK) {
    let it = null;
    try { it = api.getItemSlot(p, i); } catch (e) { it = null; }
    const nn = it && (typeof it === "string" ? it : it.name);
    if (nn && nn !== "Air" && isBanned(nn)) {
      if (C.BAN_KEEP) { if (banNote(p, nn)) told++; }
      else if (banTake(p, nn, i)) told++;
    }
    i++; n++;
  }
  st.scanI = i >= C.BAN_SLOTS ? 0 : i;
  return told;
}
// THE INSTANT ONE: read the whole inventory right now (on a pickup, on an inventory update, on a
// chest move...). Throttled, so a burst of events cannot turn into a burst of reads.
function banScanNow(p) {
  const st = S.players[p];
  if (!st || st.plot < 0) return 0;
  if (S.t - (st.scanAllAt || -99) < C.BAN_SCAN_NOW) return 0;
  st.scanAllAt = S.t;
  let took = 0;
  for (let i = 0; i < C.BAN_SLOTS; i++) {
    let it = null;
    try { it = api.getItemSlot(p, i); } catch (e) { it = null; }
    const nn = it && (typeof it === "string" ? it : it.name);
    if (!nn || nn === "Air" || !isBanned(nn)) continue;
    if (C.BAN_KEEP) { banNote(p, nn); }
    else if (banTake(p, nn, i)) took++;
  }
  return took;
}
// a strike: 1st = a word, 3rd = sent home, BAN_STRIKES-th = kicked (decays after a minute)
function strike(p, what) {
  const st = S.players[p];
  if (!st) return 0;
  if (S.t - (S.strikAt[p] || -999) > 60) S.strik[p] = 0;
  S.strikAt[p] = S.t;
  const n = (S.strik[p] = (S.strik[p] | 0) + 1);
  if (n === 1 || n === 2 || n >= C.BAN_STRIKES) {
    say(p, "\u26D4 (" + (what || "That item") + ") is not allowed in this lobby (strike " + n + "/" + C.BAN_STRIKES + ")", "yellow");
  }
  if (n >= 3 && n < C.BAN_STRIKES) tpHome(p);
  if (C.BAN_KICK && n >= C.BAN_STRIKES) {
    say(p, "\u26D4 Kicked - this arena is for painting.", "red");
    try { api.kickPlayer(p, "Banned items (" + n + " strikes)"); } catch (e) {}
  }
  return n;
}
// take it out of the inventory: the held slot, the whole stack, and a note
function confiscate(p, name) {
  const n = name || heldName(p);
  if (!n || !isBanned(n)) return false;
  let slot = 0;
  try { slot = api.getSelectedInventorySlotI(p); } catch (e) {}
  try { api.setItemSlot(p, slot, "Air", -1); } catch (e) {}
  try { api.removeItemName(p, n, C.BAN_REMOVE); } catch (e) {}
  if (!C.BAN_KEEP) banSay(p, n);          // and the line goes with it
  return true;
}
function stripBanned(p) {
  const n = heldName(p);
  if (!n || !isBanned(n)) return false;
  return confiscate(p, n);                // keeps the slot clear + says the line
}
// ---------------- GAME STATE ----------------
const S = {
  phase: "BUILD", t: 0, endAt: 0, lastLeft: -1, round: 0, theme: "", ticks: 0,
  themeShown: -1,      // the round whose big "Theme:" heading has already been shown (once a round)
  roundPeak: 0,        // v16: most players that were in the lobby at any moment of this round
  ready: false,        // true once the arena exists for the first time
  bootTicks: 0,        // tick the boot started on (the watchdog's fallback clock)
  isFinal: false,      // always false - there is no final round any more
  best: {},            // player name -> best room score this game
  dirtyPlot: {},       // rooms whose owner left - they need a reset before reuse
  aura: [],            // pending aura-burst restores
  cardAt: 0, standAt: 0,
  order: [], players: {}, sc: {}, wins: {}, bag: [],
  voteList: [], voteIdx: -1, curVotes: {}, buildTotals: {}, skipVotes: 0,
  poll: 0, free: {},   // poll = vote hold-check counter, free = /test tp timers
  strik: {}, strikAt: {},   // banned-item strikes per player
  style: {},        // player -> { wall, floor } custom room materials (shop)
  coins: {},        // NAME -> coins (our own shop currency; a number, never an item)
  cos: {},          // NAME -> { trail: <shop key>, aura: <shop key> } cosmetics that are ON
  owns: {},         // NAME -> { <shop key>: 1 } what that player has bought this session
  hud: {},          // player -> { <client option>: { until, text } } the static on-screen lines
  cosAt: 0,         // last cosmetics pass
  market: {},       // player is holding the aim marker in slot 9
  edits: {},        // plot -> { encodedPos: 1 } player edits, for fast round resets
  rq: [], rqi: 0,   // quick queue (round resets: restore floors, clear edits)
  dq: []            // deferred canvas jobs (drag strokes: re-write the pixel next tick)
};
// ---------------- BUILD ENGINE STATE ----------------
const B = {
  on: false, phase: "idle", // idle | clean | build | verify | recheck | wait | done | fail
  startT: 0, failWhy: "",
  // cleanup sweep
  cx0: 0, cx1: 0, cy0: 0, cy1: 0, cz0: 0, cz1: 0,
  cols: [], colI: 0, colState: null, colsNext: [], cleanWaitUntil: 0,
  cleanDone: 0, cleanTotal: 1, cleanOK: {}, dirty: {}, copsTmp: [],
  noChunkApi: false, chunkNulls: 0, airId: -1, cleanStuck: 0,
  // PLAN STORE: the whole job (junk removal + arena) as rectangle ops in typed
  // arrays - coordinates in Int16Array, material = index into mtab. The old
  // plan (an 80k-key object + one nested array per op) needed megabytes and
  // made bloxd's world-code runtime throw "out of memory"; this is a few KB.
  oC: null, oM: null, oN: 0, oCap: 0, cleanN: 0,
  oi: 0, ord: [], pendIdx: [], pending: 0, placed: 0, total: 0, calls: 24, bbudget: 3000,
  reordered: false, repass: 0, stuckSince: 0, afterPlace: "",
  // verify: one z plane at a time (tiny buffer) + targeted recheck rounds
  vbuf: null, vs: 0, vcell: 0, vchecked: 0, vpass: 0, pend: 0,
  blk: null, nseg: 4, dirtyN: 0, vskip: 0, vseen: 0, vnew: 0, nMis: 0,
  fixFrom: 0, fixTo: 0,
  singles: false, useSB: false, pendBlocks: 0, missBlocks: 0,
  n: 0,
  mtab: [null], midx: {}, wx: null, wz: null,
  gx0: 0, gz0: 0, gw: 0, gh: 0, gzn: 0, bx0: 0, bz0: 0, bx2: 0, bz3: 0, zL: 0, p: 51,
  // tour + reporting
  wp: 0, wt: 0, tourOn: false, tourUntil: 0, rep: 0, lastPct: -1, lastTX: 0, lastTZ: 0
};
const F = C.ORIGIN[1];
// ---------------- HELPERS ----------------
function nm(p) { try { return api.getEntityName(p); } catch (e) { return S.players[p] ? S.players[p].name : "?"; } }
// who may touch the map: the owner (C.OWNER) and anybody listed in C.ADMINS.
// "*" in the list = everybody (that is the switch the offline harness and a private test
// lobby use; DC.admin() flips it at runtime).
// the owner is the NAME in C.OWNER - but the engine also knows who owns the world, and the name a
// player is shown in game can differ from what a world author types (rank tags, a rename), so the
// world's own owner id is checked as well. That is what makes [Owner] work for a real host.
function isOwner(p) {
  if (String(nm(p)).toLowerCase() === String(C.OWNER).toLowerCase()) return true;
  try {
    const own = api.ownerDbId;
    if (own !== undefined && own !== null && own !== "") {
      const id = api.getPlayerDbId(p);
      if (id !== undefined && id !== null && String(id) === String(own)) return true;
    }
  } catch (e) {}
  return false;
}
function isAdmin(p) {
  const n = String(nm(p)).toLowerCase();
  for (let i = 0; i < C.ADMINS.length; i++) {
    const a = String(C.ADMINS[i]).toLowerCase();
    if (a === "*" || a === n) return true;
  }
  return isOwner(p);            // the owner is an admin, whichever way we worked out that they are one
}
function rankTag(p) { return isOwner(p) ? "[Owner]" : (isAdmin(p) ? "[Admin]" : ""); }
// the owner's name, rank first: "[Owner] L0ne_Surviv0r"
function displayName(p) { const r = rankTag(p), n = nm(p); return r ? r + " " + n : n; }
function say(p, t, c) { try { api.sendMessage(p, t, c ? { color: c } : undefined); } catch (e) {} }
function tell(t, c) { try { api.broadcastMessage(t, c ? { color: c } : undefined); } catch (e) {} }
// ---------------- THE STATIC ON-SCREEN TEXT ----------------
// bloxd's client options middleTextUpper / middleTextLower / middleTextTop / crosshairText are REAL
// text on the screen and a client option STAYS until it is changed - so nothing flies, nothing
// types itself out and nothing can flicker. hudText writes the line (with its own colour) and
// hudTick clears it again after HUD_STAY seconds. If a world refuses the option the line falls
// back to sendFlyingMiddleMessage once, so an old client still sees something.
function hudStyle(t, colour) {
  if (t && typeof t === "object" && typeof t.length === "number") return t;     // already styled
  return [{ str: String(t == null ? "" : t), style: { color: colour || "#FFFFFF", fontWeight: "bold" } }];
}
function hudText(p, slot, t, colour, secs) {
  if (!slot) return false;
  const styled = hudStyle(t, colour);
  const plain = (typeof t === "string" || typeof t === "number") ? String(t) : "(styled)";
  if (!S.hud[p]) S.hud[p] = {};
  S.hud[p][slot] = { until: S.t + Math.max(0, secs === undefined ? C.HUD_STAY : secs), text: plain };
  if (C.HUD) { try { api.setClientOption(p, slot, styled); return true; } catch (e) {} }
  // the fallback keeps the line in roughly the same place: the small line low, the big one centred
  try { api.sendFlyingMiddleMessage(p, styled, slot === C.HUD_SMALL ? C.FLY_NEAR : 10); return true; } catch (e2) {}
  return false;
}
function hudClear(p, slot) {
  if (S.hud[p]) delete S.hud[p][slot];
  try { api.setClientOption(p, slot, ""); } catch (e) {}
}
// once a tick: clear whatever has run out of time
function hudTick() {
  const ks = Object.keys(S.hud);
  for (let i = 0; i < ks.length; i++) {
    const p = ks[i], slots = S.hud[p];
    for (const slot in slots) if (S.t >= slots[slot].until) hudClear(p, slot);
  }
}
// the big middle line (theme, results, tutorial)
function fly(p, t, colour) { return hudText(p, C.HUD_BIG, t, colour, C.HUD_STAY); }
// the small middle line just above the hotbar (the bucket's colour message lives there)
function flyNear(p, t, colour, secs) { return hudText(p, C.HUD_SMALL, t, colour, secs); }
function flyAll(t, colour) { const ps = api.getPlayerIds(); for (let i = 0; i < ps.length; i++) fly(ps[i], t, colour); }
function snd(p, n) { try { api.playSound(p, n, 1, 1); } catch (e) {} }
function sndAll(n) { const ps = api.getPlayerIds(); for (let i = 0; i < ps.length; i++) snd(ps[i], n); }
function tp(p, x, y, z) { try { api.setPosition(p, x, y, z); } catch (e) {} }
function playersOnline() { try { return api.getPlayerIds().length; } catch (e) { return 0; } }
function barOn(p, ms) { try { api.initiateMiddleScreenBar(p, ms); } catch (e) {} }
function barOff(p) { try { api.removeMiddleScreenBar(p); } catch (e) {} }
function pitch() { return C.PLOT + C.GAP; }
function rowsN() { return Math.ceil(C.PLOTS / C.PER_ROW); }
function plotOrigin(i) { const c = i % C.PER_ROW, r = Math.floor(i / C.PER_ROW); return [C.ORIGIN[0] + c * pitch(), F, C.ORIGIN[2] + r * pitch()]; }
function plotCenter(i) { const o = plotOrigin(i); return [o[0] + C.PLOT / 2, F + 1, o[2] + C.PLOT / 2]; }
function bounds() {
  // the OUTER WALL BAND start (b0/b1) and its far corner (b2/b3) - the band is C.GAP blocks thick,
  // so the far corner is GAP-1 past PER_ROW*pitch (that term is 0 when GAP is 1)
  const x0 = C.ORIGIN[0] - C.GAP, z0 = C.ORIGIN[2] - C.GAP;
  return [x0, z0, x0 + C.PER_ROW * pitch() + C.GAP - 1, z0 + rowsN() * pitch() + C.GAP - 1];
}
function zLobby() { return C.ORIGIN[2] - 10; }
function arenaOuter() {                 // the whole stadium footprint (outer wall to outer wall)
  const b = bounds();
  return [b[0], b[1], b[2], b[3]];
}
function scoreOf(p) { return S.sc[nm(p)] || 0; }
// alone in the world? then you get to rate your own room (otherwise voting is impossible)
function soloNow() { return S.order.length <= 1; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function secsLeft() { return Math.max(0, Math.ceil(S.endAt - S.t - 1e-6)); }
function mmss(sec) { const m = Math.floor(sec / 60), r = sec % 60; return m + ":" + (r < 10 ? "0" : "") + r; }
function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
function fmtN(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
// pack a position into one int (z-major so runs along x are consecutive)
function enc(x, y, z) { return ((z + 512) << 20) | ((y + 512) << 10) | (x + 512); }
function decX(e) { return (e & 1023) - 512; }
function decY(e) { return ((e >> 10) & 1023) - 512; }
function decZ(e) { return ((e >> 20) & 1023) - 512; }
function chunkKey(x, z) { return Math.floor(x / 32) + "," + Math.floor(z / 32); }
// ---------------- PLAN (expected arena + placement ops) ----------------
// Split a box into small placement pieces. Pieces must be <=250 blocks (big
// calls get dropped) AND compact (a 100-block-long sliver can never count as
// "fully in loaded chunks", which used to stall wall/window bands forever).
function splitPush(a, b, m, arr) {
  const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]);
  const y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
  const z0 = Math.min(a[2], b[2]), z1 = Math.max(a[2], b[2]);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = z1 - z0 + 1;
  const total = w * h * d;
  if (total <= 250 && w <= C.OP_SPAN && h <= C.OP_SPAN && d <= C.OP_SPAN) {
    arr.push([[x0, y0, z0], [x1, y1, z1], m, total]);
    return;
  }
  if (w >= h && w >= d) {
    const mid = Math.floor((x0 + x1) / 2);
    splitPush([x0, y0, z0], [mid, y1, z1], m, arr); splitPush([mid + 1, y0, z0], [x1, y1, z1], m, arr);
  } else if (h >= w && h >= d) {
    const mid = Math.floor((y0 + y1) / 2);
    splitPush([x0, y0, z0], [x1, mid, z1], m, arr); splitPush([x0, mid + 1, z0], [x1, y1, z1], m, arr);
  } else {
    const mid = Math.floor((z0 + z1) / 2);
    splitPush([x0, y0, z0], [x1, y1, mid], m, arr); splitPush([x0, y0, mid + 1], [x1, y1, z1], m, arr);
  }
}
// ---------------- PLAN STORE (compact - a few dozen KB, not megabytes) ----------------
// The whole job (cleanup junk + arena) is a list of rectangle ops kept in typed
// arrays: coordinates in one Int16Array, material as an index into mtab.
// The old plan (an object with ~80k string keys + one nested array per op)
// needed megabytes and made bloxd's world-code runtime throw "out of memory".
function mId(m) {
  let id = B.midx[m];
  if (id === undefined) {
    if (B.mtab.length >= 255) return 254;
    id = B.mtab.length; B.mtab.push(m); B.midx[m] = id;
  }
  return id;
}
function opGrow(need) {
  if (need <= B.oCap) return;
  let cap = B.oCap || 2048;
  while (cap < need) cap *= 2;
  const oc = new Int16Array(cap * 6), om = new Uint8Array(cap);
  if (B.oN) { oc.set(B.oC.subarray(0, B.oN * 6)); om.set(B.oM.subarray(0, B.oN)); }
  B.oC = oc; B.oM = om; B.oCap = cap;
}
function pushOp(x0, y0, z0, x1, y1, z1, mi) {
  opGrow(B.oN + 1);
  const k = B.oN * 6;
  B.oC[k] = x0; B.oC[k + 1] = y0; B.oC[k + 2] = z0;
  B.oC[k + 3] = x1; B.oC[k + 4] = y1; B.oC[k + 5] = z1;
  B.oM[B.oN] = mi; B.oN++;
}
// placement order (the store itself is never reordered, so verification can
// always re-apply the plan exactly as it was meant to look)
function ordFull() {
  const a = [];
  for (let i = 0; i < B.oN; i++) a.push(i);
  return a;
}
function ordTotal() {
  let t = 0;
  for (let i = 0; i < B.ord.length; i++) t += opVol(B.ord[i]);
  return t;
}
function opVol(i) {
  const k = i * 6;
  return (B.oC[k + 3] - B.oC[k] + 1) * (B.oC[k + 4] - B.oC[k + 1] + 1) * (B.oC[k + 5] - B.oC[k + 2] + 1);
}
function planPush(x0, y0, z0, x1, y1, z1, m) { pushOp(x0, y0, z0, x1, y1, z1, mId(m)); }
// Split a box into small placement pieces. Pieces must be <=250 blocks (big
// calls get dropped) AND compact (a 100-block-long sliver can never count as
// "fully in loaded chunks", which used to stall wall/window bands forever).
function splitPush(a, b, m, fn) {
  const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]);
  const y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
  const z0 = Math.min(a[2], b[2]), z1 = Math.max(a[2], b[2]);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = z1 - z0 + 1;
  const total = w * h * d;
  if (total <= 250 && w <= C.OP_SPAN && h <= C.OP_SPAN && d <= C.OP_SPAN) { fn(x0, y0, z0, x1, y1, z1, m); return; }
  if (w >= h && w >= d) {
    const mid = (x0 + x1) >> 1;
    splitPush([x0, y0, z0], [mid, y1, z1], m, fn); splitPush([mid + 1, y0, z0], [x1, y1, z1], m, fn);
  } else if (h >= w && h >= d) {
    const mid = (y0 + y1) >> 1;
    splitPush([x0, y0, z0], [x1, mid, z1], m, fn); splitPush([x0, mid + 1, z0], [x1, y1, z1], m, fn);
  } else {
    const mid = (z0 + z1) >> 1;
    splitPush([x0, y0, z0], [x1, y1, mid], m, fn); splitPush([x0, y0, mid + 1], [x1, y1, z1], m, fn);
  }
}
// plan rect: add it to the plan store
function pRect(a, b, m) { splitPush(a, b, m, planPush); }
// quick rect: straight to the reset queue (applied immediately, never planned)
function qRect(a, b, m) {
  splitPush(a, b, m, function (x0, y0, z0, x1, y1, z1, mm) { S.rq.push([x0, y0, z0, x1, y1, z1, mm]); });
}
function planReset() {
  B.oN = 0; B.cleanN = 0; B.copsTmp = [];
  B.mtab = [null]; B.midx = {};
  const bb = bounds(), zL2 = zLobby();
  // verify slice geometry (one z plane at a time - tiny buffer, no full map)
  B.gx0 = bb[0] - 3; B.gz0 = zL2 - 3;
  B.gw = (bb[2] + 3) - B.gx0 + 1;
  B.gh = C.HEIGHT + 3;              // y = F .. F + HEIGHT + 2
  B.gzn = (bb[3] + 3) - B.gz0 + 1;  // number of z planes
}
// wall lines of the arena - shared by the planner and the cleanup sweep
function wallFlags() {
  const bb = bounds(), zL2 = zLobby(), p = pitch();
  B.bx0 = bb[0]; B.bz0 = bb[1]; B.bx2 = bb[2]; B.bz3 = bb[3]; B.zL = zL2; B.p = p;
  // wx/wz are flags PER COLUMN: 1 = a divider inside the arena, 2 = an OUTER band (the west and
  // east ones run south past the arena, along the lobby). Every wall is C.GAP blocks thick, so
  // every band marks C.GAP consecutive columns.
  B.wx = new Uint8Array(B.gw); B.wz = new Uint8Array(B.gzn);
  const G = C.GAP;
  const markX = function (x, v) { const ix = x - B.gx0; if (ix >= 0 && ix < B.gw) B.wx[ix] = v; };
  const markZ = function (z, v) { const iz = z - B.gz0; if (iz >= 0 && iz < B.gzn) B.wz[iz] = v; };
  for (let k = 0; k < G; k++) {
    markX(bb[0] + k, 2); markX(bb[2] - k, 2);            // west + east outer bands
    markZ(zL2 + k, 2); markZ(bb[3] - k, 2);              // lobby wall + north outer band
  }
  for (let c = 1; c < C.PER_ROW; c++) for (let k = 0; k < G; k++) markX(bb[0] + c * p + k, 1);
  for (let r = 0; r < rowsN(); r++) for (let k = 0; k < G; k++) markZ(bb[1] + r * p + k, 1);
}
// is this cell part of an arena wall? (the sweep must not airify walls)
function isArenaWall(x, y, z) {
  // the invisible roof is part of the arena too
  if (C.ROOF && y === F + C.WALL_H + 1) {
    const b = bounds();
    if (x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3]) return true;
  }
  if (y < F + 1 || y > F + C.WALL_H) return false;
  const ix = x - B.gx0, iz = z - B.gz0;
  if (ix < 0 || iz < 0 || ix >= B.gw || iz >= B.gzn) return false;
  if (B.wx[ix]) {
    // an outer band (value 2) also runs down the lobby side; an inner divider stays in the arena
    if (B.wx[ix] === 2) { if (z >= B.zL && z <= B.bz3) return true; }
    else if (z >= B.bz0 && z <= B.bz3) return true;
  }
  if (!B.wz[iz]) return false;
  return x >= B.bx0 && x <= B.bx2;
}
// one glass row (F+y) along a wall run - the real game's window bands
function pWin(xa, za, xb, zb) {
  for (let k = 0; k < C.WIN_ROWS.length; k++) {
    const y = C.WIN_ROWS[k];
    if (y < 1 || y > C.WALL_H) continue;
    pRect([xa, F + y, za], [xb, F + y, zb], WIN_BLOCK);
  }
}
function pWallH(zz, xa, xb) {
  pRect([xa, F + 1, zz], [xb, F + C.WALL_H, zz], WALL_BLOCK);
  pWin(xa, zz, xb, zz);
}
function pWallV(xx, za, zb) {
  pRect([xx, F + 1, za], [xx, F + C.WALL_H, zb], WALL_BLOCK);
  pWin(xx, za, xx, zb);
}
// room floor: white wool + light-gray grid lines every C.GRID blocks
function pRoomFloor(i) {
  const o = plotOrigin(i);
  pRect([o[0], F, o[2]], [o[0] + C.PLOT - 1, F, o[2] + C.PLOT - 1], FLOOR_BLOCK);
  if (C.GRID > 0) {
    for (let g = C.GRID; g < C.PLOT; g += C.GRID) {
      pRect([o[0] + g, F, o[2]], [o[0] + g, F, o[2] + C.PLOT - 1], GRID_BLOCK);
      pRect([o[0], F, o[2] + g], [o[0] + C.PLOT - 1, F, o[2] + g], GRID_BLOCK);
    }
  }
}
function pUnder() {
  // a solid White Concrete slab under the WHOLE stadium: rooms painted with
  // glass look down at white instead of the void
  if (!C.UNDER_LAYER) return;
  const o = arenaOuter();
  pRect([o[0], F - 1, o[1]], [o[2], F - 1, o[3]], C.UNDER_BLOCK);
}
function planArena() {
  planReset(); wallFlags();
  const b = bounds(), zL = zLobby(), p = pitch();
  // floor everywhere (rooms + lobby)
  pRect([b[0], F, zL], [b[2], F, b[3]], FLOOR_BLOCK);
  // outer shell (solid - the real game has no doors or gates). Every wall is C.GAP blocks THICK:
  // with GAP 1 the two neighbours share one layer, with GAP 2 each room owns its own, which is
  // what stops one player's Custom Walls from showing up in the room next door.
  const G = C.GAP;
  for (let k = 0; k < G; k++) pWallH(zL + k, b[0], b[2]);                  // south wall (lobby side)
  for (let k = 0; k < G; k++) pWallH(b[3] - k, b[0], b[2]);                // north wall
  for (let k = 0; k < G; k++) pWallV(b[0] + k, zL, b[3]);                  // west wall
  for (let k = 0; k < G; k++) pWallV(b[2] - k, zL, b[3]);                  // east wall
  // room divider walls (solid, no doorways): a band at every room boundary (r = 0 is the arena's
  // own south wall, which sits just inside the lobby wall)
  for (let r = 0; r < rowsN(); r++) for (let k = 0; k < G; k++) pWallH(b[1] + r * p + k, b[0], b[2]);
  // vertical dividers between room columns
  for (let c = 1; c < C.PER_ROW; c++) for (let k = 0; k < G; k++) pWallV(b[0] + c * p + k, b[1], b[3]);
  // invisible solid lid over the whole arena (players can't get above the walls)
  if (C.ROOF) pRect([b[0], F + C.WALL_H + 1, b[1]], [b[2], F + C.WALL_H + 1, b[3]], ROOF_BLOCK);
  // room floors with measurement grid
  for (let i = 0; i < C.PLOTS; i++) pRoomFloor(i);
  // one solid White Concrete slab under the whole stadium (the clean sweep only
  // touches y >= F+1, so this layer is never swept away)
  pUnder();
}
// ---------------- CLEANUP SWEEP (remove leftovers above the floor) ----------------
// Reads the whole arena volume above the floor, air-ifies anything that isn't
// part of the arena build (old walls, old player builds, broken half-built
// junk). Chunk-aware + budgeted, with an optional fast path via getChunk.
function cleanInit() {
  const b = bounds(), zL = zLobby();
  B.cx0 = b[0] - 3; B.cx1 = b[2] + 3;
  B.cz0 = zL - 3; B.cz1 = b[3] + 3;
  B.cy0 = F + 1; B.cy1 = F + C.WALL_H + 2;
  B.cols = [];
  for (let cx = Math.floor(B.cx0 / 32); cx <= Math.floor(B.cx1 / 32); cx++)
    for (let cz = Math.floor(B.cz0 / 32); cz <= Math.floor(B.cz1 / 32); cz++)
      B.cols.push([cx, cz]);
  B.colI = 0; B.colState = null; B.cleanPend = []; B.cleanWaitUntil = 0;
  B.colsNext = []; B.cleanStuck = 0;
  B.cleanDone = 0; B.cleanTotal = (B.cx1 - B.cx0 + 1) * (B.cy1 - B.cy0 + 1) * (B.cz1 - B.cz0 + 1);
  B.cops = [];
  B.airId = -1;
  if (!B.noChunkApi) {
    try {
      const id = api.blockNameToBlockId("Air", true);
      if (typeof id === "number") B.airId = id; else B.noChunkApi = true;
    } catch (e) { B.noChunkApi = true; }
  }
}
function flushRun(st) {
  if (!st.run) return;
  const r = st.run;
  if (B.copsTmp.length < 20000) B.copsTmp.push([r[0], r[1], r[2], r[3]]); // x0,y,z,x1 -> Air
  st.run = null;
}
function fastScanColumn(st) {
  const bd = st.fast.blockData;
  let ops = 0;
  for (let y = B.cy0; y <= B.cy1; y++) {
    for (let z = st.z0; z <= st.z1; z++) {
      for (let x = st.x0; x <= st.x1; x++) {
        const id = bd.get(x & 31, y & 31, z & 31);
        if (id !== B.airId && id !== undefined && id !== null && !isArenaWall(x, y, z)) {
          if (!st.run || st.run[1] !== y || st.run[2] !== z || x !== st.run[3] + 1) {
            flushRun(st); st.run = [x, y, z, x];
          } else st.run[3] = x;
        } else flushRun(st);
        ops++;
      }
      flushRun(st); // no runs across z rows
    }
  }
  flushRun(st);
  B.cleanDone += (st.x1 - st.x0 + 1) * (st.z1 - st.z0 + 1) * (B.cy1 - B.cy0 + 1);
}
function fallbackScan(st, reads) {
  while (reads > 0 && st.i < st.total) {
    const i = st.i++;
    const dx = i % st.w, rest = (i - dx) / st.w;
    const dz = rest % st.d, dy = (rest - dz) / st.d;
    const x = st.x0 + dx, z = st.z0 + dz, y = B.cy0 + dy;
    let cur = null;
    try { cur = api.getBlock(x, y, z); } catch (e) { cur = null; }
    reads--;
    if (cur === null || cur === undefined || cur === "Unloaded" || cur === "Air" || isArenaWall(x, y, z)) { flushRun(st); }
    else {
      if (!st.run || st.run[1] !== y || st.run[2] !== z || x !== st.run[3] + 1) { flushRun(st); st.run = [x, y, z, x]; }
      else st.run[3] = x;
    }
    B.cleanDone++;
  }
  if (st.i >= st.total) flushRun(st);
  return reads;
}
function tickCleanSweep() {
  let reads = C.CLEAN_READS_PER_TICK, guard = 900;
  while (reads > 0 && guard-- > 0) {
    if (!B.colState) {
      if (B.colI >= B.cols.length) {
        // pass finished: retry columns that were not loaded yet, or move on
        if (B.colsNext.length) {
          if (!B.cleanWaitUntil) {
            B.cleanWaitUntil = S.t + 150;
            tell("Waiting for " + B.colsNext.length + " far chunk(s) to load - hopping around the arena...", "gray");
          } else if (S.t > B.cleanWaitUntil) {
            tell("Gave up on " + B.colsNext.length + " column(s) that never loaded - /test rebuild once you can see that area", "yellow");
            B.colsNext = [];
          }
          if (B.colsNext.length) {
            B.cols = B.colsNext; B.colsNext = []; B.colI = 0; B.cleanStuck = B.cols.length;
            break;
          }
        }
        B.cleanStuck = 0;
        finishClean(); return;
      }
      const c = B.cols[B.colI++];
      const cx = c[0], cz = c[1], ck = cx + "," + cz;
      if (B.cleanOK[ck] && !B.dirty[ck]) { B.cleanDone += 27000; continue; }
      const cxp = cx * 32 + 16, czp = cz * 32 + 16;
      let loaded = true;
      try { if (api.isBlockInLoadedChunk) loaded = !!api.isBlockInLoadedChunk(cxp, F + 1, czp); } catch (e) { loaded = true; }
      if (!loaded) { B.colsNext.push(c); continue; }
      const st = {
        cx: cx, cz: cz, key: ck,
        x0: Math.max(cx * 32, B.cx0), x1: Math.min(cx * 32 + 31, B.cx1),
        z0: Math.max(cz * 32, B.cz0), z1: Math.min(cz * 32 + 31, B.cz1),
        i: 0, fast: null, run: null
      };
      st.w = st.x1 - st.x0 + 1; st.d = st.z1 - st.z0 + 1; st.total = st.w * st.d * (B.cy1 - B.cy0 + 1);
      // fast path: read the whole 32^3 chunk at once (falls back if unsupported)
      if (!B.noChunkApi) {
        try {
          const ch = api.getChunk ? api.getChunk([cxp, F + 1, czp]) : null;
          if (ch && ch.blockData && ch.blockData.get) st.fast = ch;
          else { B.chunkNulls++; if (B.chunkNulls >= 3) B.noChunkApi = true; }
        } catch (e) { B.noChunkApi = true; }
      }
      B.colState = st;
    }
    const st = B.colState;
    if (st.fast) {
      fastScanColumn(st);
      B.cleanOK[st.key] = true;
      B.colState = null;
    } else {
      reads = fallbackScan(st, reads);
      if (st.i >= st.total) { B.cleanOK[st.key] = true; B.colState = null; }
    }
    // any completed column is progress: keep waiting for the rest
    if (!B.colState && B.cleanWaitUntil) B.cleanWaitUntil = Math.max(B.cleanWaitUntil, S.t + 30);
  }
}
function finishClean() {
  // junk ops must be applied BEFORE the arena build, so put them at the front
  const jn = B.copsTmp.length;
  if (jn) {
    opGrow(B.oN + jn);
    B.oC.copyWithin(jn * 6, 0, B.oN * 6);   // shift the arena plan back
    B.oM.copyWithin(jn, 0, B.oN);
    const airId = mId("Air");
    for (let i = 0; i < jn; i++) {
      const r = B.copsTmp[i], k = i * 6;
      B.oC[k] = r[0]; B.oC[k + 1] = r[1]; B.oC[k + 2] = r[2];
      B.oC[k + 3] = r[3]; B.oC[k + 4] = r[1]; B.oC[k + 5] = r[2];
      B.oM[i] = airId;
    }
    B.oN += jn;
  }
  B.cleanN = jn; B.copsTmp = [];
  B.oi = 0; B.pendIdx = []; B.pending = 0; B.placed = 0;
  B.ord = ordFull(); B.total = ordTotal();
  B.phase = "build"; B.stuckSince = 0;
  if (jn) tell("Clearing " + jn + " leftover patch(es) found in the arena...", "gray");
}
// ---------------- PACED PLACEMENT ----------------
// op is "safe to write now" when its centre AND its 4 horizontal corners sit
// in loaded chunks (a centre-only test used to stall long wall/window bands).
function opLoaded(i) {
  try {
    if (!api.isBlockInLoadedChunk) return true;
    const k = i * 6;
    const x0 = B.oC[k], y0 = B.oC[k + 1], z0 = B.oC[k + 2];
    const x1 = B.oC[k + 3], y1 = B.oC[k + 4], z1 = B.oC[k + 5];
    const xc = (x0 + x1) >> 1, yc = (y0 + y1) >> 1, zc = (z0 + z1) >> 1;
    if (!api.isBlockInLoadedChunk(xc, yc, zc)) return false;
    return !!(api.isBlockInLoadedChunk(x0, yc, z0) && api.isBlockInLoadedChunk(x1, yc, z0) &&
              api.isBlockInLoadedChunk(x0, yc, z1) && api.isBlockInLoadedChunk(x1, yc, z1));
  } catch (e) { return true; }
}
function placeOp(i) {
  const k = i * 6;
  const x0 = B.oC[k], y0 = B.oC[k + 1], z0 = B.oC[k + 2];
  const x1 = B.oC[k + 3], y1 = B.oC[k + 4], z1 = B.oC[k + 5];
  const m = B.mtab[B.oM[i]];
  if (B.useSB && x0 === x1 && y0 === y1 && z0 === z1) { try { api.setBlock(x0, y0, z0, m); } catch (e) {} return; }
  try { api.setBlockRect([x0, y0, z0], [x1, y1, z1], m); } catch (e) {}
}
function tickPlaceOps() {
  let calls = 0, blocks = B.bbudget, guard = B.calls + 512;
  while (B.oi < B.ord.length && calls < B.calls && blocks > 0 && guard-- > 0) {
    const i = B.ord[B.oi++];
    if (!opLoaded(i)) {
      // deferred ops get retried late, which can flip the order of overlapping
      // pieces (a wall landing on top of its own window) - remember to replay
      // the whole plan in order once every chunk is loaded
      B.pendIdx.push(i); B.reordered = true;
      continue;
    }
    placeOp(i);
    calls++; const v = opVol(i); blocks -= v; B.placed += v;
  }
  B.pending = B.pendIdx.length;
  if (B.oi < B.ord.length) return;
  if (B.pendIdx.length) {
    // progress = fewer ops left waiting than last round; only a round with no
    // progress at all counts towards the give-up timer
    if (B.pendIdx.length < (B.lastPendN === undefined ? 1e9 : B.lastPendN)) { B.stuckSince = S.t; B.lastPendN = B.pendIdx.length; }
    if (!B.stuckSince) B.stuckSince = S.t;
    B.ord = B.pendIdx; B.pendIdx = []; B.oi = 0; B.placed = 0;
    B.pending = B.ord.length; B.total = ordTotal();
    if (S.t - B.stuckSince > C.BUILD_STALL) {
      if (playersOnline() > 0) {
        // do NOT sit here forever: hand the missing pieces to the verifier, which
        // walks its own hop lattice, reads every cell and re-places whatever is
        // wrong (that is exactly what it is for). The game can then start.
        tell("Some pieces never loaded - finishing with a verify pass.", "yellow");
        B.pending = 0; B.pendIdx = []; B.repass = C.REPASS_MAX + 1; B.reordered = false;
        B.scope = "arena";            // pieces are missing: check every block, not just the floor
        verifyBegin();
        return;
      }
      B.stuckSince = S.t;                    // empty world: nothing can load, keep waiting
    }
    return;
  }
  B.stuckSince = 0;
  if (B.reordered && B.repass < C.REPASS_MAX && B.vpass === 0) {
    // pieces waited for chunks, so some sit in the wrong order - replay the
    // whole plan in order so the intended block wins (doors stay open, glass
    // stays glass, grid lines survive).
    // Only before verification starts: a replay of already-placed work can be
    // churned by deferrals again, and replaying AFTER a repair would overwrite
    // the repair (that loop made wrong blocks come back forever).
    B.repass++; B.reordered = false;
    tell("Restoring build order (pass " + B.repass + ")...", "gray");
    B.ord = ordFull(); B.oi = 0; B.placed = 0; B.total = ordTotal();
    return;
  }
  B.pending = 0;
  if (B.afterPlace === "scan") { B.afterPlace = ""; B.vz = 0; B.vcell = 0; B.phase = "verify"; return; }
  verifyBegin();
}
// ---------------- VERIFY + REPAIR ----------------
// The arena is checked in "blocks": one z plane x a 32-wide x span, about the
// size of the area that stays loaded around a player. For every cell the
// expected block is recomputed by re-applying the op list into a tiny buffer
// (later ops win), then the cell is read back from the world.
// Verification hops along a lattice of positions (one every 51 blocks, which
// covers the whole arena) - each hop loads the chunks around it, everything
// reachable from there is checked, then the next hop. A block that could not
// be read keeps its dirty flag and gets another lap; a lap that makes no
// progress at all is what finally fails the build ("chunks").
// Wrong cells become repair ops immediately (appended to the store, so they
// are the intended last write for that cell - nothing may replay the plan over
// them afterwards). Nothing is ever silently dropped: the old queues capped at
// 20000 cells and reported success while blocks were still wrong, and memory
// now stays flat (~10 KB of buffers instead of megabytes of cell lists).
function verifyBegin() {
  B.phase = "verify";
  // canvas scope: only the FLOOR plane of each room is read back (the walls, glass,
  // roof and slab are dropped far less often, and sweeping them is what took
  // minutes). /test verifyall switches back to every block.
  B.canvasOnly = B.scope !== "arena";
  // the canvas is a single plane, so it can be read a lot faster per tick
  B.budget = B.canvasOnly ? C.READS_PER_TICK * 3 : C.READS_PER_TICK;
  B.vbuf = B.vbuf || new Uint8Array(B.gw * B.gh);
  B.nseg = Math.ceil(B.gw / 32);
  const nb = B.gzn * B.nseg;
  if (!B.blk || B.blk.length !== nb) B.blk = new Uint8Array(nb);
  B.blk.fill(1);                      // first pass: everything
  B.vz = 0; B.vcell = 0; B.vchecked = 0; B.vpass = 0; B.vnew = 0;
  B.vskip = 0; B.dirtyN = nb; B.vseen = 0;
  B.fixFrom = B.oN; B.fixTo = B.oN;
  B.afterPlace = "";
  B.pendBlocks = 0; B.missBlocks = 0; B.nMis = 0;
  B.singles = false; B.useSB = false;
  // hop lattice: chunks only load around players, so the scan walks the arena
  // in hop-sized pieces (every block sits within reach of a lattice point)
  if (!B.hx) { B.hx = []; B.hz = []; }
  B.hx.length = 0; B.hz.length = 0;
  // the hop lattice that keeps the chunks loaded while the scan walks the arena: one hop per room
  for (let lx = B.gx0 + 25; lx < B.gx0 + B.gw + 25; lx += pitch()) B.hx.push(lx);
  for (let lz = B.gz0 + 25; lz < B.gz0 + B.gzn + 25; lz += pitch()) B.hz.push(lz);
  B.vpi = 0; B.vscanList = null; B.vscanI = 0; B.vpZ = -1;
  B.leftLast = 1e9; B.deadLaps = 0;
}
function fillPlane(z) {
  const buf = B.vbuf, gh = B.gh, gx0 = B.gx0;
  buf.fill(0);
  for (let i = 0; i < B.oN; i++) {
    const k = i * 6;
    if (B.oC[k + 2] > z || B.oC[k + 5] < z) continue;
    const x0 = B.oC[k] - gx0, x1 = B.oC[k + 3] - gx0;
    // y is clamped to the verify window (F..F+gh-1): the White Concrete slab under
    // the stadium lives at F-1 and must never be written into the plane buffer
    // (a negative index used to wrap around and invent phantom blocks)
    const y0 = Math.max(0, B.oC[k + 1] - F), y1 = Math.min(gh - 1, B.oC[k + 4] - F);
    const mi = B.oM[i];
    for (let ix = x0; ix <= x1; ix++) {
      if (ix < 0 || ix >= B.gw) continue;
      const base = ix * gh;
      for (let iy = y0; iy <= y1; iy++) buf[base + iy] = mi;
    }
  }
}
// rooms that a player restyled (shop) - verification must skip those while a
// game is running, otherwise it would "repair" them back to the default stone
function styledBoxes() {
  const out = [];
  const ks = Object.keys(S.players);
  for (let i = 0; i < ks.length; i++) {
    const pl = S.players[ks[i]], st = S.style[ks[i]];
    if (!pl || pl.plot < 0 || !st) continue;
    if (st.wall === WALL_BLOCK && st.floor === FLOOR_BLOCK) continue;
    const o = plotOrigin(pl.plot);
    out.push([o[0] - 1, o[2] - 1, o[0] + C.PLOT, o[2] + C.PLOT]);
  }
  return out;
}
function inStyled(x, z, list) {
  for (let i = 0; i < list.length; i++) {
    const q = list[i];
    if (x >= q[0] && x <= q[2] && z >= q[1] && z <= q[3]) return true;
  }
  return false;
}
function tickVerifyPass() {
  const gh = B.gh, segPx = 32;
  const styled = styledBoxes();
  if (B.vpi >= B.hx.length * B.hz.length) { afterScan(); return; }
  const hk = B.vpi;
  const hx = B.hx[hk % B.hx.length], hz = B.hz[(hk / B.hx.length) | 0];
  if (!B.vscanList) {
    // one hop per lattice point, then verify everything that hop can reach
    let here = false;
    try {
      const p0 = api.getPlayerIds()[0];
      const pp = p0 ? api.getPosition(p0) : null;
      if (pp) { const dx = pp[0] - hx, dz = pp[2] - hz; if (dx * dx + dz * dz < 900) here = true; }
    } catch (e) {}
    if (!here && C.AUTO_TOUR) {
      const ps = api.getPlayerIds();
      for (let i = 0; i < ps.length; i++) tp(ps[i], hx, F + 2, hz);
      B.lastHop = S.t; B.lastHopTo = [hx, hz];
      B.phase = "wait"; B.waitUntil = S.t + 0.5;
      return;
    }
    B.vscanList = [];
    for (let q = 0; q < B.blk.length; q++) {
      if (!B.blk[q]) continue;
      const pz = (q / B.nseg) | 0, seg = q - pz * B.nseg;
      const dx = B.gx0 + seg * segPx + 16 - hx, dz = B.gz0 + pz - hz;
      if (dx * dx + dz * dz < 2116) B.vscanList.push(q);   // within 46 blocks
    }
    B.vscanI = 0; B.vpZ = -1;
  }
  let reads = B.budget || C.READS_PER_TICK, scan = 600000;
  while (B.vscanI < B.vscanList.length && (reads > 0 || scan > 0)) {
    const bi = B.vscanList[B.vscanI];
    if (!B.blk[bi]) { B.vscanI++; continue; }
    const pz = (bi / B.nseg) | 0, seg = bi - pz * B.nseg;
    const z = B.gz0 + pz;
    if (B.vpZ !== pz) { fillPlane(z); B.vpZ = pz; }
    const xa = seg * segPx, xb = Math.min(xa + segPx - 1, B.gw - 1);
    const styledSeg = styled.length > 0 && inStyled(B.gx0 + xa, z, styled);
    let broke = 0, unread = 0, stop = 0;
    for (let ix = xa; ix <= xb && !stop; ix++) {
      const base = ix * gh;
      for (let iy = 0; iy < gh; iy++) {
        if (scan <= 0 || reads <= 0) { stop = 1; break; }
        scan--;
        const v = B.vbuf[base + iy];
        if (!v) continue;
        if (B.canvasOnly && iy !== 0) continue;      // canvas scope: floor plane only
        const x = B.gx0 + ix, y = F + iy;
        if (styledSeg && inStyled(x, z, styled)) continue;   // player's custom room style
        if (api.isBlockInLoadedChunk && !api.isBlockInLoadedChunk(x, y, z)) { unread++; B.vskip++; continue; }
        let cur = null;
        try { cur = api.getBlock(x, y, z); } catch (e) { cur = null; }
        reads--; B.vchecked++;
        if (cur === null || cur === undefined || cur === "Unloaded") { unread++; B.vskip++; continue; }
        if (cur !== B.mtab[v]) {
          if (B.vnew < 20000) { pushOp(x, y, z, x, y, z, v); B.vnew++; broke++; }
        }
      }
    }
    if (stop) break;                       // out of budget: keep this block for the next tick
    if (broke > 0 || unread > 0) B.blk[bi] = 1;
    else { B.blk[bi] = 0; B.vseen++; }
    B.vscanI++;
  }
  if (B.vscanI >= B.vscanList.length) { B.vscanList = null; B.vpi++; }
}
function afterScan() {
  let left = 0;
  for (let i = 0; i < B.blk.length; i++) if (B.blk[i]) left++;
  B.dirtyN = left; B.pend = left;
  if (B.vnew > 0) {
    // place the repairs collected during this sweep (they sit at the end of
    // the store, so they are the intended last write for those cells)
    B.fixFrom = B.fixTo; B.fixTo = B.oN;
    B.ord = [];
    for (let i = B.fixFrom; i < B.fixTo; i++) B.ord.push(i);
    B.oi = 0; B.pendIdx = []; B.pending = 0; B.placed = 0; B.total = ordTotal();
    B.reordered = false; B.repass = 0; B.stuckSince = 0; B.lastPendN = 1e9;
    B.vpass++; B.nMis = B.vnew; B.vnew = 0;
    if (B.vpass > C.VERIFY_PASSES + 3) { B.missBlocks = B.nMis; finishBuild(false, "drops"); return; }
    if (B.vpass >= 5) B.useSB = true; else if (B.vpass >= 3) B.singles = true;
    if (B.vpass <= 6) { B.calls = Math.max(4, (B.calls / 2) | 0); B.bbudget = Math.max(400, (B.bbudget / 2) | 0); }
    tell("Fixing " + fmtN(B.nMis) + " wrong block(s) (pass " + B.vpass + ")...", "yellow");
    B.afterPlace = "scan";
    B.leftLast = 1e9;
    B.phase = "build"; B.lastPct = -1;
    return;
  }
  if (left > 0) {
    // chunks that were not loaded even after hopping there: give them more
    // laps (a lap with progress resets the counter) - only a few laps with no
    // progress at all mean the area truly cannot be read
    if (left >= B.leftLast) B.deadLaps = (B.deadLaps || 0) + 1;
    else B.deadLaps = 0;
    B.leftLast = left;
    if (B.deadLaps >= 3 && playersOnline() > 0) { B.pendBlocks = left; finishBuild(false, "chunks"); return; }
    if (!playersOnline()) B.deadLaps = 0;    // empty world: nothing can load, keep waiting
    B.vpi = 0; B.vscanList = null;
    B.phase = "wait"; B.waitUntil = S.t + 0.3;
    return;
  }
  B.n = B.vchecked || B.n;
  finishBuild(true, "");
}
function tickRecheck() { tickVerifyPass(); }
function finishBuild(ok, why) {
  B.on = false; B.tourOn = false;
  B.phase = ok ? "done" : "fail"; B.failWhy = why || "";
  B.vbuf = null; B.blk = null; B.vscanList = null;   // free the verify buffers
  const secs = (S.t - B.startT).toFixed(1);
  if (ok) {
    tell("Arena ready \u2713 " + C.PLOTS + " rooms \u00b7 " + C.PLOT + "x" + C.PLOT + " \u00b7 verified " + fmtN(B.n) + " blocks in " + secs + "s", "lime");
  } else if (why === "timeout") {
    tell("Build stopped by the watchdog - the arena is whatever landed, and the game starts now. /test rebuild finishes it.", "yellow");
  } else if (why === "chunks") {
    tell("Arena mostly built, but " + fmtN(B.pendBlocks || 0) + " blocks sit in chunks that never loaded.", "yellow");
    tell("Fly to the far side of the arena once, then run /test repair", "yellow");
  } else {
    tell("Arena still has " + fmtN(B.missBlocks || 0) + " block(s) the server refused after " + C.VERIFY_PASSES + " passes.", "red");
    tell("Try /test slow then /test repair (or /test status for details)", "red");
  }
}
// ---------------- ENGINE TICK ----------------
function tourPoint(k) {
  if (k >= C.PLOTS) return plotCenter(C.PLOTS - 1);
  return plotCenter(k);
}
function nearestWaypoint(tgt) {
  let best = null, bd = 1e18;
  for (let k = 0; k <= C.PLOTS; k++) {
    const w = tourPoint(k);
    const dx = w[0] - tgt[0], dz = w[2] - tgt[2], d = dx * dx + dz * dz;
    if (d < bd) { bd = d; best = w; }
  }
  return best;
}
function engineTick() {
  drainQueue();
  drainJobs();
  function drainJobs() {
    // the deferred canvas jobs (drag strokes) - a couple of ticks' worth per tick
    let n = 0;
    while (S.dq.length && n < 64) {
      const job = S.dq.shift();
      n++;
      try { job(); } catch (e) {}
    }
  }
  function drainQueue() {
    // quick resets / repaints: paced by BOTH calls and blocks, and given a much
    // bigger budget while the 15s celebration repaints all 16 rooms
    const mo = (S.phase === "RESULTS" ? C.QOPS_RESET : C.QOPS_PER_TICK);
    const mb = (S.phase === "RESULTS" ? C.QBLOCKS_RESET : C.QBLOCKS_PER_TICK);
    let ops = 0, blk = 0;
    while (S.rqi < S.rq.length && ops < mo && blk < mb) {
      const op = S.rq[S.rqi++];
      blk += (op[3] - op[0] + 1) * (op[4] - op[1] + 1) * (op[5] - op[2] + 1);
      try { api.setBlockRect([op[0], op[1], op[2]], [op[3], op[4], op[5]], op[6]); } catch (e) {}
      ops++;
    }
    if (S.rqi >= S.rq.length) { S.rq = []; S.rqi = 0; }
  }
  if (!B.on) { B.tourOn = false; return; }
  if (B.phase === "clean") tickCleanSweep();
  else if (B.phase === "build") tickPlaceOps();
  else if (B.phase === "verify") tickVerifyPass();
  else if (B.phase === "wait") { if (S.t >= B.waitUntil) B.phase = "verify"; }
  // auto-tour: hop players around so far chunks load (only in the lobby)
  const need = (B.cleanStuck > 0 || B.pending > 0 || B.tourUntil > S.t);
  if (need && C.AUTO_TOUR && (!S.ready || S.t < B.tourUntil)) {
    if (!B.tourOn) { B.tourOn = true; tell("Loading distant chunks - hopping players around the arena so everything can build \u2713", "gray"); }
    const hopGap = (B.phase === "build" && B.placed === 0) ? 0.4 : 1.25;
    if (S.t - B.wt > hopGap) {
      B.wt = S.t;
      // aim for the area that is actually waiting, fall back to cycling
      let tgt = null, direct = false;
      if (B.pendIdx.length && B.oN) {
        const k = B.pendIdx[0] * 6;
        tgt = [(B.oC[k] + B.oC[k + 3]) >> 1, F + 1, (B.oC[k + 2] + B.oC[k + 5]) >> 1];
      } else if (B.colsNext.length) {
        const c2 = B.colsNext[0];
        tgt = [c2[0] * 32 + 16, F + 2, c2[1] * 32 + 16];
      } else if (B.phase === "build" && B.ord.length && B.oi < B.ord.length) {
        // placement stalled: hop players onto the next op whose chunk is not
        // loaded yet (that op is what is holding the build up)
        for (let j = B.oi; j < B.ord.length; j++) {
          const i = B.ord[j];
          if (opLoaded(i)) continue;
          const k = i * 6;
          tgt = [(B.oC[k] + B.oC[k + 3]) >> 1, F + 2, (B.oC[k + 2] + B.oC[k + 5]) >> 1];
          direct = true;
          break;
        }
      } else if (B.blk) {
        for (let q = 0; q < B.blk.length; q++) {
          if (!B.blk[q]) continue;
          const pz = (q / B.nseg) | 0, seg = q - pz * B.nseg;
          tgt = [B.gx0 + seg * 32 + 16, F + 2, B.gz0 + pz];
          direct = true;
          break;
        }
      }
      const wp = tgt ? (direct ? tgt : nearestWaypoint(tgt)) : tourPoint(B.wp % (C.PLOTS + 1));
      B.wp++;
      if (wp) { B.lastTX = wp[0]; B.lastTZ = wp[2]; }
      const ps = api.getPlayerIds();
      for (let i = 0; i < ps.length; i++) tp(ps[i], wp[0], wp[1], wp[2]);
    }
  } else B.tourOn = false;
  // progress reports
  if (S.t - B.rep > 4) {
    B.rep = S.t;
    let pct = -1, label = "";
    if (B.phase === "clean") { pct = Math.min(100, Math.floor(100 * B.cleanDone / Math.max(1, B.cleanTotal))); label = "Cleaning leftovers"; }
    else if (B.phase === "build") { pct = Math.min(100, Math.floor(100 * B.placed / Math.max(1, B.total))); label = "Building arena"; }
    else if (B.phase === "verify") { pct = Math.min(100, Math.floor(100 * B.vseen / Math.max(1, B.blk ? B.blk.length : 1))); label = "Verifying arena"; }

    else if (B.phase === "wait") { label = "Waiting for far chunks"; pct = 99; }
    if (pct >= 0 && pct !== B.lastPct) {
      B.lastPct = pct;
      let extra = "";
      if (B.pending && B.phase === "build") extra = " (" + B.pending + " pieces waiting for chunks)";
      tell(label + ": " + pct + "%" + extra, "gray");
    }
  }
}
// Is the arena already there? A few reads of blocks that ONLY the build engine
// ever writes - the slab under the stadium, the roof lid and the lobby floor.
// Nobody can restyle those, so a match means the arena is up and the whole
// rebuild (clean + 214k-block plan + verify) can be skipped.
// the cells the boot check reads: blocks the build engine writes and nobody can build over or
// restyle. The harness reads this list too, so the "is the arena broken?" test hits the REAL
// probes instead of hard-coded coordinates.
function arenaProbes() {
  const b = bounds(), zL = zLobby(), probes = [];
  // Only blocks that the build engine writes and NOBODY can build over or restyle:
  // the invisible roof lid, the White Concrete slab under the stadium and the lobby
  // floor strip outside the rooms. The probe near the origin is first, so it is in a
  // loaded chunk as soon as a player stands in the arena.
  if (C.ROOF) {
    probes.push([b[0] + 1, F + C.WALL_H + 1, b[1] + 1, ROOF_BLOCK]);
    probes.push([b[2] - 1, F + C.WALL_H + 1, b[3] - 1, ROOF_BLOCK]);
  }
  probes.push([b[0], F - 1, b[1], C.UNDER_LAYER ? C.UNDER_BLOCK : FLOOR_BLOCK]);
  probes.push([b[0] + 1, F - 1, b[1] + 2, C.UNDER_LAYER ? C.UNDER_BLOCK : FLOOR_BLOCK]);
  probes.push([b[2], F - 1, b[3], C.UNDER_LAYER ? C.UNDER_BLOCK : FLOOR_BLOCK]);
  probes.push([b[0] + 1, F, zL + 3, FLOOR_BLOCK]);          // the lobby floor (never restyled)
  return probes;
}
function arenaExists() {
  const probes = arenaProbes();
  let read = 0, hit = 0;
  for (let i = 0; i < probes.length; i++) {
    const q = probes[i];
    let cur = null;
    try { cur = api.getBlock(q[0], q[1], q[2]); } catch (e) { continue; }
    if (cur === null || cur === undefined || cur === "Unloaded") continue;   // chunk not loaded: no opinion
    read++;
    if (cur === q[3]) hit++;
    else return false;          // readable and WRONG: the arena is missing or damaged
  }
  return read >= 2 && hit >= 2; // needs at least two witnesses before it believes anything
}
// THE FAST PATH: the only thing that ever needs rebuilding between games is the
// 16 canvases - a handful of rectangle ops through the quick queue (a few
// seconds). No clean sweep, no 214k-block plan, no verify.
function canvasJob(p, quiet) {
  for (let i = 0; i < C.PLOTS; i++) repaintCanvasOnly(i);
  if (!S.ready) { S.ready = true; beginRound(); }
  if (!quiet) say(p, "Canvases repainted (" + C.PLOTS + " rooms) - the arena itself was left alone", "aqua");
  return true;
}
function startArenaBuild(p, opts) {
  // the arena may always be (re)built before the first round; once the game is
  // running a rebuild would reset the rooms players are painting, so it needs the
  // explicit admin flag (opts.force)
  opts = opts || {};
  if (B.on && B.phase !== "fail" && B.phase !== "done") { say(p, "A build is already running - /test status to watch, /test stop to cancel", "yellow"); return; }
  if (opts.canvas) { return canvasJob(p, opts.quiet); }
  if (S.ready && !opts.force) { say(p, "A game is running - the arena is already there. Use /test force to rebuild it anyway.", "yellow"); return; }
  B.on = true; B.phase = "clean"; B.startT = S.t; B.startTicks = S.ticks; B.failWhy = "";
  B.pass = 0; B.singles = false; B.useSB = false; B.calls = C.OPS_PER_TICK; B.bbudget = C.BLOCKS_PER_TICK;
  B.placed = 0; B.total = 0; B.vi = 0; B.pend = 0; B.vchecked = 0; B.vpass = 0;
  B.pendBlocks = 0; B.missBlocks = 0;
  B.reordered = false; B.repass = 0; B.stuckSince = 0; B.afterPlace = "";
  // (the old guard here downgraded a mid-game rebuild to verify-only. The game
  // now runs from the first second, so rebuilds are gated by the S.ready check
  // above instead - otherwise the boot build would never place a block.)
  B.pend = 0; B.dirtyN = 0; B.vskip = 0; B.vseen = 0; B.vnew = 0; B.nMis = 0;
  B.blk = null; B.vscanList = null; B.vpi = 0; B.leftLast = 1e9; B.deadLaps = 0;
  B.cleanStuck = 0; B.colsNext = []; B.cleanWaitUntil = 0;
  B.lastPct = -1; B.wp = 0; B.tourUntil = 0;
  // verify scope: the canvases (fast) or the whole arena (slow but complete)
  B.scope = (opts.scope || C.VERIFY_SCOPE) === "arena" ? "arena" : "canvas";
  try { planArena(); } // always recompute the expected arena
  catch (e) { B.on = false; B.phase = "fail"; B.failWhy = "memory"; tell("Arena plan failed: " + (e && e.message ? e.message : e), "red"); return; }
  if (opts.full) { B.cleanOK = {}; B.dirty = {}; } // forget the cleanup cache
  if (opts.clean === false || C.CLEAN_MODE === "off") {
    B.cleanN = 0; B.oi = 0; B.pendIdx = []; B.pending = 0; B.placed = 0;
    B.ord = ordFull(); B.total = ordTotal();
    B.phase = "build";
  } else cleanInit();
  if (opts.build === false) { B.oi = 0; B.ord = ordFull(); verifyBegin(); }
  tell("Arena build started: " + (opts.clean === false ? "building" : "sweeping leftovers (fresh world only) + building") +
       " + verifying " + (B.scope === "canvas" ? "the canvases" : "every block") +
       " (" + C.PLOTS + " rooms \u00b7 " + C.PLOT + "x" + C.PLOT + ")", "aqua");
}
// ---------------- WORD BAG + KITS ----------------
function nextWord() {
  if (!S.bag.length) {
    S.bag = WORDS.slice();
    for (let i = S.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), t = S.bag[i]; S.bag[i] = S.bag[j]; S.bag[j] = t; }
  }
  return S.bag.pop();
}
// ---------------- SHOP MENU ----------------
// A shop (press B while playing) with:
//   * Kit pages  - every creative kit page as a buyable item (one hotbar each)
//   * Vote       - the 5 rating wools
//   * Game       - join / leave / start / status
//   * Build      - arena rebuild / verify / speed (the /test shortcuts)
// Every shop call is guarded one by one, so a world that rejects one item
// still gets all the others (that is what broke Paint Cube's menu).
let SHOP_OK = false;
const SHOP_ITEMS = [];
function tryApi(fn) { try { fn(); return true; } catch (e) { return false; } }
// /shop (and the shop button) opens bloxd's shop UI. It never used to exist as a function -
// /shop threw "openShop is not defined" - so this wraps the API call and falls back to a line.
function openShop(p) {
  // the tiles are per player (the balance, the blue "Selected" badge, the admin page), so they are
  // refreshed right before the shop opens - that is the one moment they have to be right
  syncAdminShop(p); syncStyleShop(p); syncPaintingShop(p);
  try { api.openShop(p, true); return true; }
  catch (e) { say(p, "The shop is not available in this world - press B in game, or use /brush and /eraser.", "yellow"); return false; }
}
function initShop() {
  SHOP_ITEMS.length = 0;
  const cat = function (key, title, prio, auto) {
    tryApi(function () { api.configureShopCategory(key, { customTitle: title, sortPriority: prio, autoSelectCategory: !!auto }); });
  };
  cat("MyRoom", "My Room", 9, true);
  cat("Painting", "Brush", 7);
  cat("Cosmetics", "Cosmetics", 6);
  cat("Custom Floors", "Custom Floors", 5);
  cat("Custom Walls", "Custom Walls", 4);
  cat("Build", "Arena / Testing (admin)", 1);
  // NO coin page and no coin tiles: the balance lives in the sidebar (visible in every phase, even
  // behind the shop) and in /coins. The shop is only things you can buy.
  // ---- My Room: actions only. Theme / points / rankings are NOT shop pages,
  //      they live in the animated sidebar (top right) - like the real game.
  const gamedefs = [
    ["home", "Back to my room", "Teleport to your own canvas", 40],
    ["clear", "Clear my room", "Wipe what you built (the Compass can undo it)", 39],
    ["help", "How to play", "Controls, tools and the rules", 38]
  ];
  for (let i = 0; i < gamedefs.length; i++) {
    const g = gamedefs[i];
    if (tryApi(function () {
      api.createShopItem("MyRoom", g[0], { image: g[0] === "home" ? "Compass" : "Stone",
        customTitle: g[1], description: g[2], canBuy: true, buyButtonText: "Do it", sortPriority: g[3] });
    })) SHOP_ITEMS.push("game:" + g[0]);
  }
  // ---- brush + eraser size (type a number, or tap a preset) ----
  // v16: the icon on these tiles has to be a real bloxd name - "Brush" and "Eraser" are not item
  // names, which is why those tiles came up blank. A yellow paintball for the brush, a Sponge
  // (which is exactly what the hotbar eraser is) for the eraser.
  const pdefs = [
    ["brush", "Brush size", "How many pixels one click paints \u2014 type a number 1-" + C.BRUSH_MAX, 60, "Yellow Paintball"],
    ["eraser", "Eraser size", "How many pixels the Sponge rubs out \u2014 type a number 1-" + C.BRUSH_MAX, 59, "Sponge"]
  ];
  for (let i = 0; i < pdefs.length; i++) {
    const d = pdefs[i];
    if (tryApi(function () {
      api.createShopItem("Painting", d[0], {
        image: d[4], customTitle: d[1], description: d[2],
        canBuy: true, buyButtonText: "Set", sortPriority: d[3],
        userInput: { type: "number", placeholderText: "1-" + C.BRUSH_MAX }
      });
    })) SHOP_ITEMS.push(d[0]);
  }
  // ONE TAP PRESETS, the same five numbers for both tools: 1 / 2 / 3 / 5 / 7. Setting the ERASER
  // size never touches your hotbar (no item is swapped, nothing is given) - it only changes how
  // many pixels the Sponge in slot 8 rubs out.
  for (let i = 0; i < BRUSH_SIZES.length; i++) {
    const n = BRUSH_SIZES[i];
    const keys = [["br", "brush", "Brush", "Yellow Paintball"], ["er", "eraser", "Eraser", "Sponge"]];
    for (let k = 0; k < keys.length; k++) {
      const q = keys[k], key = q[0] + n;
      if (tryApi(function () {
        api.createShopItem("Painting", key, {
          image: q[3], customTitle: q[2] + " " + n + "x" + n,
          description: "One tap: " + q[1] + " size " + n + "x" + n + (q[0] === "er" ? " (your hotbar stays as it is)" : ""),
          canBuy: true, buyButtonText: "Use", sortPriority: 50 - i * 2 - k
        });
      })) SHOP_ITEMS.push(key);
    }
  }
  // ---- Custom Walls / Custom Floors (the real game's sidebar) ----
  // every wall / floor costs PRICE coins (cost + currency are what the shop prints on the tile)
  // v16 BUG FIX: the tiles must NOT carry cost/currency. bloxd's shop only knows its own
  // currencies (Coal / Diamond) and a world code price tag like { cost: 100, currency: "Gold Coin" }
  // made the CLIENT refuse every buy ("you cannot afford it") no matter how many coins the player
  // had - the world was never even asked. The price is now written in words on the tile and the
  // coins are actually taken in onPlayerBoughtShopItem (spendCoins), which is the only place the
  // balance lives. Same reason the Default wall/floor has no price and no "Buy" on it.
  for (let i = 0; i < WALL_STYLES.length; i++) {
    const w = WALL_STYLES[i], key = "wall" + i;
    if (tryApi(function () {
      api.createShopItem("Custom Walls", key, {
        image: w[0], customTitle: w[1] + (i === 0 ? "  (default)" : ""),
        description: i === 0 ? "Free - your room starts with this one." : w[2] + "  \u00B7  " + C.PRICE + " coins from your balance",
        canBuy: true, buyButtonText: i === 0 ? "Use (free)" : "Buy (" + C.PRICE + ")",
        isSelected: i === 0, sortPriority: 100 - i
      });
    })) SHOP_ITEMS.push(key);
  }
  for (let i = 0; i < FLOOR_STYLES.length; i++) {
    const f = FLOOR_STYLES[i], key = "floor" + i;
    if (tryApi(function () {
      api.createShopItem("Custom Floors", key, {
        image: f[0], customTitle: f[1] + (i === 0 ? "  (default)" : ""),
        description: i === 0 ? "Free - your room starts with this one." : f[2] + "  \u00B7  " + C.PRICE + " coins from your balance",
        canBuy: true, buyButtonText: i === 0 ? "Use (free)" : "Buy (" + C.PRICE + ")",
        isSelected: i === 0, sortPriority: 100 - i
      });
    })) SHOP_ITEMS.push(key);
  }
  // the two rows that left in v16 (Grass + River walls) must not leave their old tiles behind:
  // createShopItem replaces by key, so keys past the end of the list are deleted by hand
  for (let i = WALL_STYLES.length; i < WALL_STYLES.length + 4; i++) {
    try { api.deleteShopItem("Custom Walls", "wall" + i); } catch (e) {}
  }
  // the COIN COUNTER, one tile in each category that sells something (v16 item 5): the balance is
  // per player, so the title is written per player by syncPurseShop()
  const purseCats = ["Cosmetics", "Custom Walls", "Custom Floors"];
  for (let i = 0; i < purseCats.length; i++) {
    if (tryApi(function () {
      api.createShopItem(purseCats[i], "purse", {
        image: "Gold Coin", customTitle: "\uD83E\uDE99 coins", description: "Your balance - spend it here",
        canBuy: false, sortPriority: 200
      });
    })) SHOP_ITEMS.push("purse:" + purseCats[i]);
  }
  // ---- COSMETICS: trails (particles that follow you) + auras (your name colour). PRICE each. ----
  for (let i = 0; i < TRAILS.length; i++) {
    const t = TRAILS[i], key = t[0];
    if (tryApi(function () {
      api.createShopItem("Cosmetics", key, {
        image: t[4], customTitle: t[1], description: t[2] + "  \u00B7  " + C.PRICE + " coins from your balance",
        canBuy: true, buyButtonText: "Buy (" + C.PRICE + ")", sortPriority: 90 - i
      });
    })) SHOP_ITEMS.push(key);
  }
  for (let i = 0; i < AURAS.length; i++) {
    const a = AURAS[i], key = a[0];
    if (tryApi(function () {
      api.createShopItem("Cosmetics", key, {
        image: a[4], customTitle: a[1], description: a[2] + "  \u00B7  " + C.PRICE + " coins from your balance",
        canBuy: true, buyButtonText: "Buy (" + C.PRICE + ")", sortPriority: 80 - i
      });
    })) SHOP_ITEMS.push(key);
  }
  // ---- arena build buttons ----
  const bdefs = [
    ["reset", "Repaint canvases", "The fast one: wipe all 16 rooms back to their clean floor (seconds)", 40],
    ["rebuild", "Rebuild + verify canvases", "Place what is missing and re-check the floors (no clean sweep)", 39],
    ["repair", "Verify canvases", "Re-read the 16 floors and fix anything dropped", 38],
    ["clean", "Clean leftovers (slow)", "Sweep everything above the floor - run after a re-paste if old builds are left", 37],
    ["full", "Full arena rebuild (slow)", "Clean + build + verify every block of the arena", 36],
    ["speed", "Build speed", "Toggle slow (8) / normal (" + C.OPS_PER_TICK + ") calls per tick", 35]
  ];
  for (let i = 0; i < bdefs.length; i++) {
    const bd = bdefs[i];
    if (tryApi(function () {
      api.createShopItem("Build", bd[0], { image: "Stone", customTitle: bd[1], description: "ADMIN: " + bd[2], canBuy: true, buyButtonText: "Run", sortPriority: bd[3] });
    })) SHOP_ITEMS.push("build:" + bd[0]);
  }
  SHOP_OK = SHOP_ITEMS.length > 0;
  return SHOP_OK;
}
// ---------------- SHOP PURCHASES ----------------
globalThis.onPlayerBoughtShopItem = function (p, cat, key, item, userInput) {
  const st = pl(p);
  // ---- the arena / testing page is ADMIN ONLY (the tiles are hidden for everybody else too,
  //      this is the backstop in case a client still sends the click) ----
  if (ADMIN_SHOP_KEYS.indexOf(key) >= 0 && !isAdmin(p)) {
    say(p, "\u26D4 That is an admin tool - only [Owner] " + C.OWNER + " can rebuild the map or change the build settings.", "red");
    try { api.sendOverShopInfo(p, "Admin only"); } catch (e) {}
    return;
  }
  // ---- cosmetics: buy once, then equip / unequip whenever you like (v17) ----
  if (key.indexOf("trail") === 0 || key.indexOf("aura") === 0) {
    const isTrail = key.indexOf("trail") === 0;
    const c = cosOf(p);
    const worn = (isTrail ? c.trail : c.aura) === key;
    if (worn) {                                   // clicking what you wear takes it off (free)
      if (isTrail) c.trail = ""; else c.aura = "";
      applyCos(p, true);
      markSave(p);                 // v19: remember what is being worn
      syncOwnShop(p);
      say(p, "\u21A9 " + cosName(key) + " unequipped - it stays in your shop, ready to wear again", "aqua");
      try { api.sendOverShopInfo(p, cosName(key) + " off"); } catch (e) {}
      return;
    }
    const owned = ownsCos(p, key);
    if (!owned) {
      if (!spendCoins(p, C.PRICE, cosName(key))) return;
      markOwned(p, key);
    }
    if (isTrail) c.trail = key; else c.aura = key;
    applyCos(p, true);
    markSave(p);                   // v19: remember what is being worn
    syncOwnShop(p);
    if (!owned) snd(p, "cashRegister");
    say(p, (owned ? "\u2728 " + cosName(key) + " equipped (you already own it - free)"
                  : "\uD83D\uDED2 BOUGHT: " + cosName(key) + " - it is yours for the session, equip or unequip it whenever you like") +
           (isTrail ? " - it follows you around the arena" : " - look at your name tag and your body glow"), "lime");
    try { api.sendOverShopInfo(p, cosName(key) + " equipped"); } catch (e) {}
    return;
  }
  // ---- walls + floors: PRICE coins each. Switching back to one you already wear is free. ----
  if (key.indexOf("wall") === 0 || key.indexOf("floor") === 0) {
    const isWall = key.indexOf("wall") === 0;
    const list = isWall ? WALL_STYLES : FLOOR_STYLES;
    const n = parseInt(key.slice(isWall ? 4 : 5), 10);
    if (isNaN(n) || !(n >= 0 && n < list.length)) return;
    const mat = list[n][0], label = list[n][1] + (isWall ? " wall" : " floor");
    const cur = styleOf(p);
    if ((isWall ? cur.wall : cur.floor) === mat) {
      // v17: clicking what you are wearing UNEQUIPS it - back to the default (index 0), free
      const back = (isWall ? WALL_STYLES : FLOOR_STYLES)[0][0];
      if (n === 0) { say(p, label + " is already on your room - and the default is what you fall back to", "aqua"); return; }
      setStyle(p, isWall ? "wall" : "floor", back);
      syncStyleShop(p);
      say(p, "\u21A9 " + label + " unequipped - your room is back to the default " + (isWall ? "wall" : "floor") + " (it stays bought)", "aqua");
      try { api.sendOverShopInfo(p, label + " off"); } catch (e) {}
      return;
    }
    // v16: index 0 of each list is the DEFAULT style - free, and its tile carries no price at all
    if (n === 0) {
      setStyle(p, isWall ? "wall" : "floor", mat);
      syncStyleShop(p);
      say(p, "\uD83C\uDFE0 " + styleName(isWall ? "wall" : "floor", mat) + " " + (isWall ? "wall" : "floor") + " is on - the default is free", "aqua");
      try { api.sendOverShopInfo(p, styleName(isWall ? "wall" : "floor", mat) + " on (free)"); } catch (e) {}
      return;
    }
    const owned = ownsCos(p, key);                  // v17: paid for once = yours for the session
    if (!owned) {
      if (!spendCoins(p, C.PRICE, label)) return;
      markOwned(p, key);
    }
    setStyle(p, isWall ? "wall" : "floor", mat);
    syncStyleShop(p);
    if (!owned) snd(p, "cashRegister");
    say(p, owned ? "\uD83D\uDED2 " + label + " equipped (you already own it - free)"
                 : "\uD83D\uDED2 BOUGHT: " + label + " - it is yours for the session, equip or unequip it whenever you like", "lime");
    try { api.sendOverShopInfo(p, label + " equipped"); } catch (e) {}
    return;
  }
  // the brush + eraser sizes (type a number, or the quick buttons)
  if (key === "brush" || key === "eraser" || key.indexOf("br") === 0 || key.indexOf("er") === 0) {
    const isBrush = key === "brush" || key.indexOf("br") === 0;
    let n = parseInt(String(userInput === undefined || userInput === null ? "" : userInput), 10);
    if (key.indexOf("br") === 0 && key !== "brush") n = parseInt(key.slice(2), 10);
    if (key.indexOf("er") === 0 && key !== "eraser") n = parseInt(key.slice(2), 10);
    if (!(n >= 1 && n <= C.BRUSH_MAX)) { say(p, "Brush size is a number 1-" + C.BRUSH_MAX + " (quick picks: " + BRUSH_SIZES.join(" / ") + ")", "yellow"); return; }
    if (isBrush) st.brush = n; else st.esize = n;      // the ERASER size never swaps a hotbar item
    markSave(p);                                         // v19: sizes come back next time
    syncPaintingShop(p);
    const toolName = isBrush ? "Brush" : "Eraser";
    say(p, toolName + " is now " + n + "x" + n + " pixels" + (isBrush ? " - one click paints " + (n * n) + " of them" : " - the Sponge rubs out " + (n * n) + " pixels a click, nothing in your hotbar changes"), "lime");
    try { api.sendOverShopInfo(p, (isBrush ? "Brush" : "Eraser") + " " + n + "x" + n); } catch (e) {}
    return;
  }
  // My Room tile (the only shop page that does something instead of showing something)
  if (key === "home") { tpHome(p, true, true, true); say(p, "Back at your canvas - looking down at it (your painting is kept - /test wipe cleans it)", "aqua"); return; }
  if (key === "clear") { clearRoom(p); return; }
  if (key === "help") { helpCmd(p); return; }
  // arena
  if (key === "reset") { canvasJob(p, false); return; }
  if (key === "rebuild") { startArenaBuild(p, { clean: false, build: true, verify: true, full: true, force: true, scope: "canvas" }); return; }
  if (key === "repair") { startArenaBuild(p, { clean: false, build: false, verify: true, force: true, scope: "canvas" }); return; }
  if (key === "clean") { startArenaBuild(p, { clean: true, build: true, verify: true, full: true, force: true, scope: "arena" }); return; }
  if (key === "full") { startArenaBuild(p, { clean: true, build: true, verify: true, full: true, force: true, scope: "arena" }); return; }
  if (key === "speed") {
    B.calls = B.calls <= 8 ? C.OPS_PER_TICK : 8;
    say(p, "Build speed: " + B.calls + " calls/tick", "aqua");
    return;
  }
};
// ---------------- ROOM STYLES (shop: Custom Floors / Custom Walls) ----------------
// mark the player's current wall + floor with the blue "Selected" badge
function syncStyleShop(p) {
  const st = styleOf(p);
  for (let i = 0; i < WALL_STYLES.length; i++) { try { api.updateShopItemForPlayer(p, "Custom Walls", "wall" + i, { isSelected: WALL_STYLES[i][0] === st.wall }); } catch (e) {} }
  for (let i = 0; i < FLOOR_STYLES.length; i++) { try { api.updateShopItemForPlayer(p, "Custom Floors", "floor" + i, { isSelected: FLOOR_STYLES[i][0] === st.floor }); } catch (e) {} }
  syncOwnShop(p);                  // v17: ...and then the Bought / Equipped labels on top
}
// ---------------- v17: "bought" + equip / unequip ----------------
// One tile per wall, floor, trail and aura is rewritten for THIS player:
//   not owned          -> "Buy (100)"  + the price in the description
//   owned, not worn    -> "Name  ✔ bought"    / button "Equip"      (free)
//   owned and worn     -> "Name  ✔ equipped"  / button "Unequip"    (free)
//   the free default   -> "Name (default)"    / "Equip (free)" | "Unequip"
// Nothing here charges anything: the money is only ever taken in onPlayerBoughtShopItem.
function tileState(p, cat, key, name, desc, free, worn) {
  const owned = free || ownsCos(p, key);
  let patch;
  if (!owned) {
    patch = { customTitle: name, description: desc + "  \u00B7  " + C.PRICE + " coins from your balance",
              buyButtonText: "Buy (" + C.PRICE + ")", isSelected: false };
  } else if (worn) {
    patch = { customTitle: name + (free ? "  (default)" : "") + "  \u2714 equipped",
              description: free ? "The default - free for ever." : "Bought. Equip / unequip whenever you like (free).",
              buyButtonText: "Unequip", isSelected: true };
  } else {
    patch = { customTitle: name + (free ? "  (default)" : "") + (free ? "" : "  \u2714 bought"),
              description: free ? "The default - free." : "Bought. Tap to wear it again (free).",
              buyButtonText: free ? "Equip (free)" : "Equip", isSelected: false };
  }
  try { api.updateShopItemForPlayer(p, cat, key, patch); } catch (e) {}
  return owned;
}
function syncOwnShop(p) {
  if (!SHOP_OK || !S.players[p]) return false;
  if (!C.OWN_FOREVER) return false;
  const sty = styleOf(p), c = cosOf(p);
  for (let i = 0; i < WALL_STYLES.length; i++) {
    const w = WALL_STYLES[i];
    tileState(p, "Custom Walls", "wall" + i, w[1], w[2], i === 0, sty.wall === w[0]);
  }
  for (let i = 0; i < FLOOR_STYLES.length; i++) {
    const f = FLOOR_STYLES[i];
    tileState(p, "Custom Floors", "floor" + i, f[1], f[2], i === 0, sty.floor === f[0]);
  }
  for (let i = 0; i < TRAILS.length; i++) tileState(p, "Cosmetics", TRAILS[i][0], TRAILS[i][1], TRAILS[i][2], false, c.trail === TRAILS[i][0]);
  for (let i = 0; i < AURAS.length; i++) tileState(p, "Cosmetics", AURAS[i][0], AURAS[i][1], AURAS[i][2], false, c.aura === AURAS[i][0]);
  return true;
}
function styleName(kind, mat) {
  const list = kind === "floor" ? FLOOR_STYLES : WALL_STYLES;
  for (let i = 0; i < list.length; i++) if (list[i][0] === mat) return list[i][1];
  return mat;
}
// v16: a style saved before v16 could be one of the walls that left the shop (Grass / River). The
// first read of a player's style checks the saved materials against the lists and falls back to the
// default, so nobody is left with a wall that no longer exists on any tile. (Checked once per player
// - pristineFloor() reads this on every pixel, so the scan must not run per call.)
function styleIn(list, mat) {
  for (let i = 0; i < list.length; i++) if (list[i][0] === mat) return true;
  return false;
}
function styleOf(p) {
  if (!S.style[p]) S.style[p] = { wall: WALL_BLOCK, floor: FLOOR_BLOCK };
  const s2 = S.style[p];
  if (!s2.chk) {
    s2.chk = 1;
    if (!styleIn(WALL_STYLES, s2.wall)) s2.wall = WALL_BLOCK;
    if (!styleIn(FLOOR_STYLES, s2.floor)) s2.floor = FLOOR_BLOCK;
  }
  return s2;
}
// Repaint the player's room walls + floor with their shop choices (quick queue job:
// the arena plan is never touched, and glass rows / the measuring grid go back on top)
// what = "walls" (default) | "floor" | "both": only THAT half of the room is written
function applyRoomStyle(p, quiet, what) {
  const pl2 = S.players[p];
  if (!pl2 || pl2.plot < 0) return false;
  const st = styleOf(p), w = what || "walls";
  paintRoomShell(pl2.plot, st.floor, st.wall, w);
  if (!quiet) {
    if (w === "walls") say(p, "Walls restyled: " + st.wall + " - your painting is untouched", "lime");
    else if (w === "floor") say(p, "Floor restyled: " + st.floor + " (the canvas is cleared - the Compass undoes it)", "lime");
    else say(p, "Room restyled: " + st.floor + " floor, " + st.wall + " walls", "lime");
  }
  return true;
}
function setStyle(p, kind, blockName) {
  const st = styleOf(p);
  if (kind === "floor") st.floor = blockName; else st.wall = blockName;
  markSave(p);                 // v19: the room style is part of the player's saved data
  syncOwnShop(p);              // v17: the Bought / Equipped labels follow any style change
  const pl2 = S.players[p];
  if (pl2 && pl2.plot >= 0) applyRoomStyle(p, false, kind === "floor" ? "floor" : "walls");
  else say(p, styleName(kind, blockName) + " " + kind + " saved - it applies to your room", "aqua");
  return st;
}
// ONLY the canvas: the floor plane + the measuring grid, in the room's own floor
// material. ~2,900 cells a room (46k for all 16) instead of 250k, and the walls,
// glass, roof and slab are never touched.
// v18: `now` = write the canvas back RIGHT NOW instead of queueing it. A spawn wipe uses this: a
// clean has to be finished before the player can paint again, and a queued repaint would drain over
// the next few seconds and could put the clean canvas back on top of a fresh stroke.
function repaintCanvasOnly(i, now) {
  S.repaints = (S.repaints | 0) + 1;
  const owner = plotOwner(i), st = owner ? styleOf(owner) : null;
  const floorMat = (st && st.floor) ? st.floor : FLOOR_BLOCK;
  const o = plotOrigin(i);
  const put = now
    ? function (a, b, m) { try { api.setBlockRect(a, b, m); } catch (e) {} }
    : qRect;
  put([o[0], F, o[2]], [o[0] + C.PLOT - 1, F, o[2] + C.PLOT - 1], floorMat);
  if (C.GRID > 0) {
    for (let g = C.GRID; g < C.PLOT; g += C.GRID) {
      put([o[0] + g, F, o[2]], [o[0] + g, F, o[2] + C.PLOT - 1], GRID_BLOCK);
      put([o[0], F, o[2] + g], [o[0] + C.PLOT - 1, F, o[2] + g], GRID_BLOCK);
    }
  }
}
// floor + grid + the four wall planes + the glass bands (only used when a player
// PICKS a custom floor/wall - the shell can never be changed by building)
// what = "both" | "walls" | "floor". Walls and floor are SEPARATE jobs on purpose: changing the
// wall style used to repaint the floor as well, which wiped the painting (the floor IS the canvas).
function paintRoomShell(i, floorMat, wallMat, what) {
  const o = plotOrigin(i);
  const doFloor = what !== "walls", doWalls = what !== "floor";
  if (doFloor) {
    qRect([o[0], F, o[2]], [o[0] + C.PLOT - 1, F, o[2] + C.PLOT - 1], floorMat || FLOOR_BLOCK);
    if (C.GRID > 0) {
      for (let g = C.GRID; g < C.PLOT; g += C.GRID) {
        qRect([o[0] + g, F, o[2]], [o[0] + g, F, o[2] + C.PLOT - 1], GRID_BLOCK);
        qRect([o[0], F, o[2] + g], [o[0] + C.PLOT - 1, F, o[2] + g], GRID_BLOCK);
      }
    }
  }
  if (!doWalls) return;
  const x0 = o[0] - 1, x1 = o[0] + C.PLOT, z0 = o[2] - 1, z1 = o[2] + C.PLOT, yT = F + C.WALL_H;
  qRect([x0, F + 1, z0], [x1, yT, z0], wallMat || WALL_BLOCK);
  qRect([x0, F + 1, z1], [x1, yT, z1], wallMat || WALL_BLOCK);
  qRect([x0, F + 1, z0], [x0, yT, z1], wallMat || WALL_BLOCK);
  qRect([x1, F + 1, z0], [x1, yT, z1], wallMat || WALL_BLOCK);
  for (let k = 0; k < C.WIN_ROWS.length; k++) {
    const y = F + C.WIN_ROWS[k];
    qRect([x0, y, z0], [x1, y, z0], WIN_BLOCK);
    qRect([x0, y, z1], [x1, y, z1], WIN_BLOCK);
    qRect([x0, y, z0], [x0, y, z1], WIN_BLOCK);
    qRect([x1, y, z0], [x1, y, z1], WIN_BLOCK);
  }
}
// ---------------- HOTBAR: 7 blocks + eraser + undo + redo ----------------
function pl(p) {
  if (!S.players[p]) S.players[p] = {
    name: nm(p), plot: -1, pal: BUILD_KIT.slice(),
    undo: [], redo: [], step: null, stepAt: 0, stepCells: 0, toolAt: -9,
    brush: C.DEF_BRUSH, esize: C.DEF_BRUSH, sig: "", said: -99, cardAt: -99, hintAt: -99, card: true
  };
  if (!S.players[p].pal) S.players[p].pal = BUILD_KIT.slice();
  if (!S.players[p].brush) S.players[p].brush = C.DEF_BRUSH;
  if (!S.players[p].esize) S.players[p].esize = C.DEF_BRUSH;
  return S.players[p];
}
function giveBuildKit(p) {
  const st = pl(p);
  try { api.clearInventory(p); } catch (e) {}
  for (let i = 0; i < BUILD_KIT.length; i++) {
    const b = st.pal[i] || BUILD_KIT[i];
    try { api.setItemSlot(p, i, b, -1); } catch (e) { try { api.giveItem(p, b, 64); } catch (e2) {} }
  }
  // slot 6: the bucket. It stays exactly "Bucket" - no renaming.
  try { api.setItemSlot(p, SLOT_FILL, BUCKET, 1); } catch (e) { try { api.giveItem(p, BUCKET, 1); } catch (e2) {} }
  // slot 7: the spade that matches your current brush size (2x2 out of the box = Stone Spade)
  st.spade = spadeForSize(brushSize(p));
  try { api.setItemSlot(p, SLOT_SPADE, SPADES[st.spade][0], 1, { customDisplayName: spadeLabel(st.spade) }); } catch (e) {}
  try { api.setItemSlot(p, SLOT_ERASE, TOOL_ERASE, 1, { customDisplayName: ERASE_LABEL }); } catch (e) {}
  try { api.setItemSlot(p, SLOT_UNDO, TOOL_UNDO, 1, { customDisplayName: UNDO_LABEL }); } catch (e) {}
  try { api.setItemSlot(p, SLOT_REDO, TOOL_REDO, 1, { customDisplayName: REDO_LABEL }); } catch (e) {}
}
// guessers... voters get the five tiers instead
function giveVoteKit(p) {
  try { api.clearInventory(p); } catch (e) {}
  for (let i = 0; i < VOTE_WOOLS.length; i++) {
    const w = VOTE_WOOLS[i];
    try { api.setItemSlot(p, i, w[0], 1, { customDisplayName: w[2].toUpperCase() + "  (+" + w[1] + " pts)" }); }
    catch (e) { try { api.giveItem(p, w[0], 1); } catch (e2) {} }
  }
}
function giveKitFor(p) {
  if (S.phase === "VOTE") giveVoteKit(p); else giveBuildKit(p);
}
globalThis.onPlayerSelectInventorySlot = function (p, i2) {
  // the vote wools need no menu: whatever wool you are HOLDING when the room's
  // 15s run out is your vote (tickVote reads the held item every second)
  pl(p).sel = i2 | 0;
  // SWITCHED TO THE BUCKET: fly the "this colour, and this is what a click does" message - no
  // click needed to see it
  let it2 = null;
  try { it2 = api.getItemSlot(p, i2); } catch (e) { it2 = null; }
  const n3 = it2 && (typeof it2 === "string" ? it2 : it2.name);
  if (n3 === BUCKET) fillHint(p);
  // scrolled onto a banned item: say so (never take it)
  let it = null;
  try { it = api.getItemSlot(p, i2); } catch (e) { it = null; }
  const n2 = it && (typeof it === "string" ? it : it.name);
  if (n2 && n2 !== "Air" && isBanned(n2)) {
    if (C.BAN_KEEP) banNote(p, n2);
    else banTake(p, n2, i2);
  }
};
function heldName(p) {
  let h = null;
  try { h = api.getHeldItem(p); } catch (e) { return ""; }
  if (h === null || h === undefined) return "";
  const n = typeof h === "string" ? h : h.name;
  return n && n !== "Air" ? n : "";
}
// the tier index of the spade a player is holding (-1 = not holding a spade)
function spadeIdx(name) {
  for (let i = 0; i < SPADES.length; i++) if (SPADES[i][0] === name) return i;
  return -1;
}
// the spade tier that matches a brush size (the closest one): used when the kit is handed out,
// so the spade in your hand always says what your brush is
function spadeForSize(n) {
  let best = 0, d = 999;
  for (let i = 0; i < SPADES.length; i++) {
    const dd = Math.abs(SPADES[i][1] - n);
    if (dd < d) { d = dd; best = i; }
  }
  return best;
}
function spadeLabel(i) { return SPADE_LABEL + "  (" + SPADES[i][1] + "x" + SPADES[i][1] + ")"; }
// RIGHT click on a spade: the next tier, and the brush size that goes with it
// v17: RIGHT click with the Sponge = the next eraser size, the same ladder as the spade
// (1 / 2 / 3 / 5 / 7, wrapping round) - but NOTHING in the hotbar changes. The Sponge stays the
// Sponge; only how many pixels one wipe covers moves. The old build erased on a right click.
function eraserCycle(p, x, z) {
  const st = pl(p);
  if (S.t - (st.erCy || -99) < 0.2) return true;         // one step per click, never two
  st.erCy = S.t;
  // where the right click happened: a right click can reach us twice (a place + a click) and the
  // second one is swallowed below - but only if it is the SAME pixel, so a normal left click stays
  // free to erase wherever it likes.
  st.erCyX = (x === undefined || x === null) ? null : Math.floor(x);
  st.erCyZ = (z === undefined || z === null) ? null : Math.floor(z);
  const cur = eraserSize(p);
  const i = BRUSH_SIZES.indexOf(cur);
  const next = i < 0 ? BRUSH_SIZES[0] : BRUSH_SIZES[(i + 1) % BRUSH_SIZES.length];
  st.esize = next;
  markSave(p);                                               // v19: sizes come back next time
  syncPaintingShop(p);
  flyNear(p, "\uD83E\uDDFD Eraser " + next + "x" + next + " - " + (next * next) + " pixels a wipe", "#F0ABFC");
  card(p);                                               // the sidebar shows the new size
  // v18c: NO SOUND AT ALL on a size change - not even a quiet one. The size is right there on
  // screen (the line above the hotbar and the sidebar), and the click was already noisy enough.
  return true;
}
function spadeCycle(p) {
  const n = heldName(p);
  if (!n || !SPADE_SIZE[n]) return false;
  const st = pl(p);
  if (S.t - (st.spadeAt || -99) < 0.2) return true;          // one step per click, never two
  st.spadeAt = S.t;
  const idx = spadeIdx(n);
  // an exotic spade jumps to the top of the ladder; the five real tiers step up and wrap round
  const next = idx < 0 ? SPADES.length - 1 : (idx + 1) % SPADES.length;
  const name = SPADES[next][0], size = Math.min(C.BRUSH_MAX, SPADES[next][1]);
  // put the new spade where the old one is: look for it in the inventory first (the held item is
  // usually the selected slot, but nothing here assumes that), then the selected slot, then a give
  let slot = -1;
  if (C.BAN_SLOTS > 0) {
    for (let i = 0; i < C.BAN_SLOTS; i++) {
      let it = null;
      try { it = api.getItemSlot(p, i); } catch (e) { it = null; }
      const nn = it && (typeof it === "string" ? it : it.name);
      if (nn === n) { slot = i; break; }
    }
  }
  if (slot < 0) {
    slot = SLOT_SPADE;
    try { const sl = api.getSelectedInventorySlotI(p); if (sl !== null && sl !== undefined && sl >= 0) slot = sl; } catch (e) {}
  }
  try { api.setItemSlot(p, slot, name, 1, { customDisplayName: spadeLabel(next) }); }
  catch (e) { try { api.giveItem(p, name, 1); } catch (e2) {} }
  st.brush = size;                                           // the brush follows the spade
  markSave(p);                                               // v19: sizes come back next time
  st.spade = next;
  syncPaintingShop(p);
  card(p);                                                   // the sidebar shows it right now
  const nxt = SPADES[(next + 1) % SPADES.length];
  say(p, "\uD83D\uDD8C Brush is now " + size + "x" + size + " (" + name + ") - RIGHT click again for " +
         nxt[1] + "x" + nxt[1], "lime");
  fly(p, "Brush " + size + "x" + size, "#7DD3FC");
  return true;
}
function toolOf(p) {
  const n = heldName(p);
  if (n === BUCKET) return "fill";
  if (SPADE_SIZE[n]) return "spade";
  if (n === TOOL_ERASE) return "erase";
  if (n === TOOL_UNDO) return "undo";
  if (n === TOOL_REDO) return "redo";
  return "";
}
// ---------------- PLAYER SLOTS + ROOMS ----------------
function plotOwner(i) { for (const k in S.players) if (S.players[k].plot === i) return k; return null; }
function freePlot() {
  const used = {};
  for (const k in S.players) if (S.players[k].plot >= 0) used[S.players[k].plot] = 1;
  for (let i = 0; i < C.PLOTS; i++) if (!used[i]) return i;
  return -1;
}
function inRoom(i, x, z) {
  const o = plotOrigin(i);
  return x >= o[0] && x < o[0] + C.PLOT && z >= o[2] && z < o[2] + C.PLOT;
}
function markEdit(i, x, y, z) { if (!S.edits[i]) S.edits[i] = {}; S.edits[i][enc(x, y, z)] = 1; B.dirty[chunkKey(x, z)] = 1; }
// one hint per player per 3s (a drag fires a change event on every block)
// v16: is this inventory index one of the locked tool slots (hotbar 6-10 = index 5-9)?
// -1 / null / anything past the hotbar is free, so an ordinary drag is never touched.
function slotLocked(i) {
  if (!C.LOCK_TOOLS) return false;
  if (i === undefined || i === null || i < 0) return false;
  return i >= SLOT_FILL && i <= SLOT_REDO;
}
function lockSay(p) {
  const st = pl(p);
  if (S.t - (st.lockAt || -99) < C.LOCK_MSG) return false;
  st.lockAt = S.t;
  say(p, "\uD83D\uDD12 Slots 6-10 are your tools (bucket, spade, Sponge, Compass, Clock) - they stay where they are.", "yellow");
  return true;
}
function hint(p, t) {
  const st = pl(p);
  if (S.t - st.hintAt < 3) return false;
  st.hintAt = S.t;
  say(p, t, "yellow");
  return true;
}
// face = true ONLY on a spawn: that is the one time the code touches your camera (it looks
// straight down at the canvas). Every other trip home - the pull-back, /room, a vote tour -
// moves your feet and leaves your camera alone.
// THE SPAWN POINT (v16): the centre of your own 50x50 cube, C.SPAWN_H blocks up (half of the
// 50-block wall height), so you look straight down on your own canvas when the room appears.
// THE SPAWN HOVER (v17): you arrive at (centre, half height, centre) looking straight down and you
// STAY there - no 25-block drop. Gravity is set to 0 for that player until the hover ends; then it
// comes back and you can walk (and, in creative, fly). The hover ends when
//   * you move horizontally (more than C.HOVER_MOVE blocks), or
//   * C.HOVER_SECS pass, or
//   * the round moves on (the vote tour / any other teleport), or
//   * you ask for it with /ground.
// A fall-damage guard is queued for the landing, so the moment gravity returns cannot hurt.
function hoverStart(p) {
  const st = S.players[p];
  if (!st || !C.HOVER) return false;
  let q = null;
  try { q = api.getPosition(p); } catch (e) {}
  st.hover = 1;
  st.hoverAt = S.t;
  st.hovX = q ? q[0] : null;
  st.hovZ = q ? q[2] : null;
  try { api.setClientOption(p, "gravityMultiplier", 0); } catch (e) {}
  return true;
}
function hoverEnd(p, quiet) {
  const st = S.players[p];
  if (!st || !st.hover) return false;
  st.hover = 0;
  try { api.setClientOption(p, "gravityMultiplier", 1); } catch (e) {}
  try { api.preventFallDamageNextGrounding(p); } catch (e) {}
  if (!quiet) flyNear(p, "\uD83E\uDDFD Gravity back - you are on your canvas", "#7DD3FC", 2.5);
  return true;
}
function hoverTick() {
  if (!C.HOVER) return 0;
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i], st = S.players[p];
    if (!st || !st.hover) continue;
    if (S.phase !== "BUILD") { hoverEnd(p, true); continue; }              // the vote tour moves you
    if (S.t - (st.hoverAt || 0) > C.HOVER_SECS) { hoverEnd(p); continue; }
    let q = null;
    try { q = api.getPosition(p); } catch (e) {}
    if (!q) continue;
    if (st.hovX !== null && st.hovX !== undefined &&
        (Math.abs(q[0] - st.hovX) > C.HOVER_MOVE || Math.abs(q[2] - st.hovZ) > C.HOVER_MOVE)) hoverEnd(p);
  }
  return 1;
}
function spawnPoint(i) {
  const o = plotOrigin(i);
  const h = C.SPAWN_H > 0 ? C.SPAWN_H : Math.round(C.WALL_H / 2);
  return [o[0] + C.PLOT / 2, F + h, o[2] + C.PLOT / 2];
}
function tpHome(p, face, spawn, keep) {
  const st = S.players[p];
  if (!st || st.plot < 0) return false;
  const c = spawn ? spawnPoint(st.plot) : plotCenter(st.plot);
  tp(p, c[0], c[1], c[2]);
  if (spawn) {
    if (C.SPAWN_FALL) { try { api.preventFallDamageNextGrounding(p); } catch (e) {} }
    hoverStart(p);                       // v17: hold them there (no drop) until they move
    // v18: A SPAWN ON YOUR OWN CUBE WIPES THE CANVAS (item 4). Every real spawn lands here: a
    // join, a respawn and the start of a round. The pull-back inside tickBuild and the "you were
    // outside your room" rescue call tpHome WITHOUT the flag, so a painting in progress is safe.
    // The very first spawn of a session is skipped: you cannot have painted anything yet, and the
    // dirty-plot rule already clears a plot somebody left mid-round.
    // `keep` = a deliberate mid-round trip home (/home, /room): you pushed the button to LOOK at
    // your canvas, so that one never wipes it. Everything else is a real spawn and does.
    if (C.CLEAR_ON_SPAWN && !keep) {
      // v19: ALWAYS clean. The old code skipped "the first spawn of a session" - but a leave
      // deletes S.players[p], so a rejoin makes a brand new state object and EVERY rejoin
      // counted as a first-ever join, which left the old half-finished painting standing
      // ("i rejoined and this wasnt clean, half").
      // VOTING is the one exception: joining mid-vote must never wipe the canvas on show.
      if (S.phase !== "VOTE") cleanCanvas(p, S.phase === "BUILD" ? "spawned" : "");
    }
  } else hoverEnd(p, true);              // any other trip (vote tour, /test tp, pull-back) lands normally
  if (face) lookDown(p);
  st.ray = null; st.rayAt = -99;                 // the old aim is stale after a teleport
  return true;
}
// SPAWN ONLY: stand in the middle of your canvas and look straight down at it.
// (The every-tick pull-back calls tpHome(p) without the flag, so it never touches your camera,
//  and neither does a vote tour or /test tp.)
function lookDown(p) {
  if (!C.SPAWN_CAM) return false;
  const d = C.SPAWN_DIR || [0, -1, 0];
  const l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || 1;
  const dir = [d[0] / l, d[1] / l, d[2] / l];
  let ok = false;
  try { api.setCameraDirection(p, dir); ok = true; } catch (e) { ok = false; }
  // and drop the cached aim so the look-ray uses the new angle at once
  const st = S.players[p];
  if (st) { st.ray = null; st.rayAt = -99; }
  return ok;
}
function aimFrom(from, to, p) {
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2];
  const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
  try { api.setCameraDirection(p, [dx / l, dy / l, dz / l]); } catch (e) {}
}
// ---------------- PAINTING: brush, canvas, undo / redo / eraser ----------------
// NOTHING is ever placed in the world. A click paints the FLOOR PIXEL of your own
// room with the block you are holding; the brush is a square of pixels around it.
// The "previous" state of any pixel is always known (the clean canvas: your floor
// material, or the measuring grid line), so undo needs no bookkeeping.
function pristineFloor(i, x, z) {
  const o = plotOrigin(i), lx = x - o[0], lz = z - o[2], owner = plotOwner(i);
  const st = owner ? styleOf(owner) : null;
  if (C.GRID > 0 && ((lx > 0 && lx % C.GRID === 0) || (lz > 0 && lz % C.GRID === 0))) return GRID_BLOCK;
  return (st && st.floor) ? st.floor : FLOOR_BLOCK;
}
function brushSize(p) { const st = pl(p); return Math.min(C.BRUSH_MAX, Math.max(1, st.brush | 0 || 1)); }
function eraserSize(p) { const st = pl(p); return Math.min(C.BRUSH_MAX, Math.max(1, st.esize | 0 || 1)); }
// v18c: THE CLIENT'S OWN CROSSHAIR. getPlayerTargetInfo() hands back the block the player is really
// aiming at - the same block the client highlights - so a drag follows the crosshair exactly, with
// no camera info and no ray marching at all. This is the fix for "the drag does not work": the
// engine-side ray needs getPlayerFacingInfo (which some worlds do not answer), while the target
// info is the client's own answer to "what am I pointing at". Only a pixel of YOUR canvas is
// accepted here; anything else falls through to the ray.
function targetPixel(p) {
  const st = S.players[p];
  if (!st || st.plot < 0) return null;
  let tp = null;
  try { tp = api.getPlayerTargetInfo(p); } catch (e) { S.aimErr = String((e && e.message) ? e.message : e); return null; }
  if (!tp) return null;
  S.aimRaw = tp;
  const pos = tp.position, adj = tp.adjacent;
  if (pos && pos.length === 3) {
    const x = Math.floor(pos[0]), y = Math.floor(pos[1]), z = Math.floor(pos[2]);
    if (y === F && inRoom(st.plot, x, z)) return { x: x, y: y, z: z };
  }
  if (adj && adj.length === 3) {
    const x = Math.floor(adj[0]), y = Math.floor(adj[1]), z = Math.floor(adj[2]);
    if (y === F && inRoom(st.plot, x, z)) return { x: x, y: y, z: z };
  }
  return null;
}
// the square of pixels a click paints, kept inside the room
function brushRect(i, x, z, size) {
  const o = plotOrigin(i), half = Math.floor((size - 1) / 2);
  const x0 = Math.max(o[0], Math.min(x - half, o[0] + C.PLOT - size));
  const z0 = Math.max(o[2], Math.min(z - half, o[2] + C.PLOT - size));
  return [x0, z0, x0 + size - 1, z0 + size - 1];
}
function markRect(i, x0, z0, x1, z1) {
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) markEdit(i, x, F, z);
}
// one step of the undo history = the ops the player applied (undo reverts them all)
function stepPush(p, op) {
  flushErase(p);                   // v16: an eraser stroke that is still open lands in the history first
  const st = pl(p), area = op.t === "f" ? (op.x1 - op.x0 + 1) * (op.z1 - op.z0 + 1) : op.cells.length;
  if (!st.step || S.t - st.stepAt > C.UNDO_GROUP || (st.stepCells | 0) + area > C.UNDO_CELLS) {
    st.step = []; st.stepCells = 0; st.undo.push(st.step);
    if (st.undo.length > C.UNDO_STEPS) st.undo.shift();
  }
  st.stepAt = S.t; st.stepCells = (st.stepCells | 0) + area;
  st.step.push(op);
  st.redo.length = 0;
}
function opArea(op) { return op.t === "f" ? (op.x1 - op.x0 + 1) * (op.z1 - op.z0 + 1) : op.cells.length; }
function opRevert(op) {            // take the op back: the pixels go to their clean state
  const i = op.i;
  if (op.t === "e") {              // v16: undo of an ERASER stroke - put the old colours back
    for (let k = 0; k < op.cells.length; k++) { try { api.setBlock(op.cells[k][0], F, op.cells[k][2], op.cells[k][1]); } catch (e) {} }
    for (let k = 0; k < op.cells.length; k++) markEdit(i, op.cells[k][0], F, op.cells[k][2]);
    return;
  }
  if (op.t === "f") {
    for (let x = op.x0; x <= op.x1; x++) for (let z = op.z0; z <= op.z1; z++) { try { api.setBlock(x, F, z, pristineFloor(i, x, z)); } catch (e) {} }
    markRect(i, op.x0, op.z0, op.x1, op.z1);
  } else {
    for (let k = 0; k < op.cells.length; k++) { try { api.setBlock(op.cells[k][0], F, op.cells[k][2], pristineFloor(i, op.cells[k][0], op.cells[k][2])); } catch (e) {} }
    for (let k = 0; k < op.cells.length; k++) markEdit(i, op.cells[k][0], F, op.cells[k][2]);
  }
}
function opApply(op) {             // put the op back
  const i = op.i;
  if (op.t === "e") {              // v16: redo of an ERASER stroke - wipe them out again
    for (let k = 0; k < op.cells.length; k++) { try { api.setBlock(op.cells[k][0], F, op.cells[k][2], pristineFloor(i, op.cells[k][0], op.cells[k][2])); } catch (e) {} }
    for (let k = 0; k < op.cells.length; k++) markEdit(i, op.cells[k][0], F, op.cells[k][2]);
    return;
  }
  if (op.t === "f") {
    try { api.setBlockRect([op.x0, F, op.z0], [op.x1, F, op.z1], op.mat); } catch (e) {}
    markRect(i, op.x0, op.z0, op.x1, op.z1);
  } else {
    for (let k = 0; k < op.cells.length; k++) { try { api.setBlock(op.cells[k][0], F, op.cells[k][2], op.cells[k][1]); } catch (e) {} }
    for (let k = 0; k < op.cells.length; k++) markEdit(i, op.cells[k][0], F, op.cells[k][2]);
  }
}
function undoEdit(p) {
  const st = pl(p);
  flushErase(p);                   // v16: erase, then press the Compass at once - the stroke is in
  const step = st.undo.pop();
  if (!step || !step.length) { say(p, "Nothing to undo", "gray"); return false; }
  let n = 0;
  for (let k = step.length - 1; k >= 0; k--) { opRevert(step[k]); n += opArea(step[k]); }
  st.redo.push(step); st.step = null; st.stepCells = 0;
  say(p, "Undo - " + n + " pixel" + (n === 1 ? "" : "s") + " back", "aqua");
  snd(p, "anvil_land");
  return true;
}
function redoEdit(p) {
  const st = pl(p);
  const step = st.redo.pop();
  if (!step || !step.length) { say(p, "Nothing to redo", "gray"); return false; }
  let n = 0;
  for (let k = 0; k < step.length; k++) { opApply(step[k]); n += opArea(step[k]); }
  st.undo.push(step); st.step = null; st.stepCells = 0;
  say(p, "Redo - " + n + " pixel" + (n === 1 ? "" : "s"), "aqua");
  snd(p, "harp_pling");
  return true;
}
function toolCooldown(p) {
  const st = pl(p);
  if (S.t - st.toolAt < C.TOOL_COOLDOWN) return false;
  st.toolAt = S.t;
  return true;
}
// paint a square of pixels with one block (one setBlockRect call per click)
function paintFill(p, i, x0, z0, x1, z1, mat, defer) {
  dropQueued(i, x0, z0, x1, z1);          // v18: the newest paint wins over a queued repaint
  try { api.setBlockRect([x0, F, z0], [x1, F, z1], mat); } catch (e) {}
  // DRAG: the engine is about to apply the player's own break to this very pixel, so
  // the same rectangle is written again on the next tick (it lands last, whatever the
  // engine does with the break).
  if (defer) { try { qRect([x0, F, z0], [x1, F, z1], mat); } catch (e) {} }
  markRect(i, x0, z0, x1, z1);
  stepPush(p, { t: "f", i: i, x0: x0, z0: z0, x1: x1, z1: z1, mat: mat });
}
// ONE undo step, however big: the fill pushes its own step instead of being grouped by
// stepPush() (whose per-step cell budget is meant for brush strokes)
function stepPushOne(p, ops, cells) {
  flushErase(p);
  const st = pl(p);
  if (!ops || !ops.length) return false;
  st.undo.push(ops);
  if (st.undo.length > C.UNDO_STEPS) st.undo.shift();
  st.step = null;                  // the next stroke starts its own step
  st.stepCells = 0;
  st.stepAt = S.t;
  st.redo.length = 0;
  return true;
}
// reusable buffers (one fill at a time, 2,500 cells for a 50x50 canvas)
const FILL_SEEN = new Uint8Array(64 * 64);
const FILL_IS = new Uint8Array(64 * 64);
const FILL_STK = new Int32Array(64 * 64);
// THE BUCKET CLICK: flood the enclosed region you are pointing at with st.lastPaint.
// Reads each pixel at most once, writes one setBlockRect per run of the region, and the whole
// thing lands in the undo history as a single step (one Compass click takes it back).
function fillAt(p, x, y, z) {
  const st = pl(p), i = st.plot;
  if (i < 0) { hint(p, "You have no room right now"); return false; }
  if (S.phase !== "BUILD") { hint(p, "Painting is only open while the round timer runs"); return false; }
  if (S.t - (st.fillAt || -99) < C.FILL_COOLDOWN) return false;      // a held mouse repeats clicks
  const a = aimPoint(p, x, y, z);
  if (!a.ok) { hint(p, a.why); return false; }
  const o = plotOrigin(i);
  const fx = Math.floor(a.x), fz = Math.floor(a.z);
  if (!inRoom(i, fx, fz)) { hint(p, "That is outside your canvas - paint your own room"); return false; }
  const want = st.lastPaint || C.DEF_PAINT;
  let target = null;
  try { target = api.getBlock(fx, F, fz); } catch (e) { target = null; }
  if (target === null || target === undefined || target === "Unloaded") { hint(p, "That pixel is not loaded yet - try again"); return false; }
  if (target === want) { hint(p, "That area is already " + want + " - the bucket fills the enclosed spot"); return false; }
  st.fillAt = S.t;
  const W = C.PLOT, N = W * W;
  const row0 = Math.floor(fz - o[2]), col0 = Math.floor(fx - o[0]);
  FILL_SEEN.fill(0, 0, N);
  FILL_IS.fill(0, 0, N);
  // FILL_SEEN: 0 = not read yet, 1 = part of the region, 2 = something else (an edge / other paint)
  // visit() reads a cell ONCE and says whether it is part of the region - and only the first
  // visit counts, so the stack can never hold the same pixel twice.
  const visit = function (k) {
    if (FILL_SEEN[k]) return false;
    const gx = o[0] + (k % W), gz = o[2] + Math.floor(k / W);
    let b = null;
    try { b = api.getBlock(gx, F, gz); } catch (e) { b = null; }
    if (b === target) { FILL_SEEN[k] = 1; FILL_IS[k] = 1; return true; }
    FILL_SEEN[k] = 2;
    return false;
  };
  let n = 0, k0 = row0 * W + col0, tooBig = false;
  if (!visit(k0)) { hint(p, "The bucket needs a spot to start from - try the pixel you are aiming at"); return false; }
  FILL_STK[0] = k0; n = 1;
  let total = 0;
  while (n > 0) {
    const k = FILL_STK[--n];
    total++;
    if (total > C.FILL_MAX) { tooBig = true; break; }
    const col = k % W, row = Math.floor(k / W);
    if (col > 0 && visit(k - 1)) FILL_STK[n++] = k - 1;
    if (col < W - 1 && visit(k + 1)) FILL_STK[n++] = k + 1;
    if (row > 0 && visit(k - W)) FILL_STK[n++] = k - W;
    if (row < W - 1 && visit(k + W)) FILL_STK[n++] = k + W;
  }
  if (tooBig) {
    hint(p, "That region is bigger than " + fmtN(C.FILL_MAX) + " pixels - the bucket only fills part of it");
    return false;
  }
  // group the region into runs (one rect per row of every stripe): a full canvas is 50 writes,
  // not 2,500
  const runs = [];
  for (let row = 0; row < W; row++) {
    let col = 0, base = row * W;
    while (col < W) {
      if (!FILL_IS[base + col]) { col++; continue; }
      const start = col;
      while (col < W && FILL_IS[base + col]) col++;
      runs.push([o[0] + start, o[0] + col - 1, o[2] + row]);
    }
  }
  if (!runs.length) return false;                                  // (cannot happen, but never throw)
  if (runs.length > C.FILL_RUNS) {
    hint(p, "That shape is too fiddly (" + runs.length + " strips) - the bucket fills open areas and shapes up to " + C.FILL_RUNS);
    return false;
  }
  const ops = [];
  for (let r2 = 0; r2 < runs.length; r2++) {
    const rn = runs[r2];
    try { api.setBlockRect([rn[0], F, rn[2]], [rn[1], F, rn[2]], want); } catch (e) {}
    markRect(i, rn[0], rn[2], rn[1], rn[2]);
    ops.push({ t: "f", i: i, x0: rn[0], z0: rn[2], x1: rn[1], z1: rn[2], mat: want });
  }
  stepPushOne(p, ops, total);
  st.lastPaint = want;
  S.fillN = (S.fillN | 0) + 1; S.fillLast = total;
  say(p, "\uD83E\uDEE3 Filled " + fmtN(total) + " pixels with " + want + " - the Compass undoes it", "aqua");
  const hex = PAINT_HEX[want];
  flyNear(p, (hex ? [{ str: "\u25A0 ", style: { color: hex, fontWeight: "bold" } }] : [])
    .concat([{ str: "FILLED " + fmtN(total) + " px", style: { color: "#4ADE80", fontWeight: "bold" } }]));
  snd(p, "splash");
  return true;
}
// erase a square: remember what was under it first, so it can be undone
// v16: THE ERASER IS PART OF THE UNDO HISTORY. Every wipe - the click AND the every-tick drag
// repeat (silent = true) - drops what it found into a per-stroke buffer; the buffer is pushed as a
// single { t:"e" } step by flushErase() the moment the stroke stops (or before the next op / before
// an undo click itself). A pixel can only be recorded once per stroke, because after the first wipe
// it is the clean canvas again and eraseRect skips it.
function eraseNote(p, i, cells) {
  const st = S.players[p];
  if (!st) return 0;
  if (st.erPlot !== i) { st.erPlot = i; st.erCells = null; }     // a different room = a new stroke
  if (!st.erCells) st.erCells = [];
  let n = 0;
  for (let k = 0; k < cells.length; k++) { st.erCells.push(cells[k]); n++; }
  st.erAt = S.t;
  return n;
}
function flushErase(p) {
  const st = S.players[p];
  if (!st || !st.erCells || !st.erCells.length || st.erFlush) return 0;
  const cells = st.erCells;
  st.erCells = null;
  st.erAt = -99;
  st.erFlush = 1;
  try {
    st.undo.push([{ t: "e", i: st.erPlot, cells: cells }]);      // ONE stroke = one Compass click
    if (st.undo.length > C.UNDO_STEPS) st.undo.shift();
    st.step = null; st.stepCells = 0; st.stepAt = S.t;
    st.redo.length = 0;
  } finally { st.erFlush = 0; }
  return cells.length;
}
// the stroke is over when nothing has been wiped for C.ERASE_GROUP seconds; anything else the
// player does meanwhile (painting, the bucket, /clear, a Compass click) flushes it first, so the
// order in the history is always the order things happened in
function flushEraseQuiet() {
  for (let i = 0; i < S.order.length; i++) {
    const st = S.players[S.order[i]];
    if (!st || !st.erCells || !st.erCells.length) continue;
    if (S.t - (st.erAt || 0) >= C.ERASE_GROUP) flushErase(S.order[i]);
  }
}
function eraseRect(p, i, x0, z0, x1, z1, silent) {
  dropQueued(i, x0, z0, x1, z1);          // v18: the same rule for the eraser
  const cells = [];
  for (let x = x0; x <= x1; x++) {
    for (let z = z0; z <= z1; z++) {
      const want = pristineFloor(i, x, z);
      let cur = null;
      try { cur = api.getBlock(x, F, z); } catch (e) {}
      if (cur === null || cur === undefined || cur === "Unloaded" || cur === want) continue;
      cells.push([x, cur, z]);
    }
  }
  if (!cells.length) return 0;
  eraseNote(p, i, cells);
  for (let k = 0; k < cells.length; k++) {
    const c = cells[k];
    try { api.setBlock(c[0], F, c[2], pristineFloor(i, c[0], c[2])); } catch (e) {}
    markEdit(i, c[0], F, c[2]);
  }
  return cells.length;
}
// PAINT one click. Anything that is not your canvas is refused with a reason.
// ---------------- AIMING: your whole room is in range ----------------
// A click that lands further than ~3 blocks arrives with NO block coordinates, so the
// code aims for the player: march the look-ray a short way (that catches walls, glass
// and anything close), then jump straight to where the ray crosses the floor plane -
// one read, however far away that is. Answers are cached for a moment so a drag does
// not pay for the ray on every single click.
function blockRead(x, y, z) {
  try { const b = api.getBlock(x, y, z); return b === undefined ? null : b; } catch (e) { return null; }
}
function rayLook(p, force) {
  const st = pl(p);
  if (!force && st.ray && S.t - (st.rayAt || -99) < C.RAY_COOLDOWN) return st.ray;
  const done = function (r) { st.ray = r; st.rayAt = S.t; return r; };
  // 1. THE CLIENT'S CROSSHAIR (v18c) - the exact block the player is pointing at
  const tp = targetPixel(p);
  if (tp) { S.aimSrc = "target"; return done({ ok: true, x: tp.x, y: tp.y, z: tp.z, hit: null, dist: 0, src: "target" }); }
  // 2. the camera ray - needs getPlayerFacingInfo, and still the only way to paint BEYOND the
  //    client's own reach (the "unlimited range" feature)
  S.aimSrc = "ray";
  let f = null;
  try { f = api.getPlayerFacingInfo(p); } catch (e) { S.rayErr = String((e && e.message) ? e.message : e); f = null; }
  if (!f || !f.camPos || !f.dir) return done({ ok: false, why: "That click was out of reach - aim at the floor, any distance works" });
  let cam = f.camPos, d = f.dir;
  // hedge: some worlds hand back the block the player stands on instead of the eye.
  // If "the camera" is at the player's feet, lift it to eye height - the aim stays true.
  try {
    const pp = api.getPosition(p);
    if (pp && Math.abs(pp[1] - cam[1]) < 0.9) cam = [cam[0], pp[1] + C.EYE_H, cam[2]];
  } catch (e) {}
  const l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
  if (!l) return done({ ok: false, why: "The camera gave no direction - aim again" });
  const dx = d[0] / l, dy = d[1] / l, dz = d[2] / l;
  const above = cam[1] > F + 1.001;      // the camera is over the canvas plane
  // near march: whatever the ray runs into first (a wall, glass, a tower) wins.
  // Reaching the canvas plane ends the march - the exact crossing is computed below.
  let px = null, py = null, pz = null;
  const near = Math.min(C.RAY_NEAR, C.RANGE);
  for (let t = C.RAY_STEP; t <= near; t += C.RAY_STEP) {
    const x = Math.floor(cam[0] + dx * t), y = Math.floor(cam[1] + dy * t), z = Math.floor(cam[2] + dz * t);
    if (x === px && y === py && z === pz) continue;
    px = x; py = y; pz = z;
    if (above && y <= F) break;                      // reached the canvas: no need to read the floor
    const b = blockRead(x, y, z);
    if (b === null) continue;                        // no block reads here - the floor crossing still works
    if (b === "Unloaded") continue;                  // not loaded is not "nothing"
    if (b !== "Air") return done({ ok: true, x: x, y: y, z: z, hit: b, dist: t, src: "near" });
  }
  // the exact pixel: where the look-ray goes under the top face of the floor.
  // ONE read, and it is just as precise from the far corner of the room.
  if (above && dy < -0.0001) {
    const t = (F + 1 - cam[1]) / dy + 0.001;
    if (t > 0 && t <= C.RANGE) {
      const x = Math.floor(cam[0] + dx * t), z = Math.floor(cam[2] + dz * t);
      if (!inRoom(st.plot, x, z)) return done({ ok: false, why: "That is another room - you can only paint your own canvas" });
      const b = blockRead(x, F, z);
      if (!(b === "Unloaded")) return done({ ok: true, x: x, y: F, z: z, hit: b, dist: t, src: "floor" });
    }
  }
  return done({ ok: false, why: "Nothing to paint there - aim at your own floor canvas" });
}
// the pixel a click meant: the click's own block when bloxd gave one, otherwise the ray
function aimPoint(p, x, y, z, force) {
  if (x !== undefined && x !== null && y !== undefined && y !== null) return { ok: true, x: x, y: y, z: z, src: "click" };
  const r = rayLook(p, force);
  // v18c: KEEP the source the ray reported ("target" = the client's crosshair, "floor"/"near" = the
  // camera ray, "click" = the coordinates the client sent) - it used to be flattened to "ray" here,
  // which made /test aim and DC.aim() unable to say WHERE the pixel came from.
  return r.ok ? { ok: true, x: r.x, y: r.y, z: r.z, src: r.src || "ray", dist: r.dist, hit: r.hit } : r;
}
function paintAt(p, x, y, z, want, defer) {
  const st = pl(p), i = st.plot;
  if (i < 0) return "You have no room right now";
  const a = aimPoint(p, x, y, z);
  if (!a.ok) return a.why;
  const fx = Math.floor(a.x), fy = Math.floor(a.y), fz = Math.floor(a.z);
  // the phase comes first: while you are voting you are standing in OTHER people's rooms on
  // purpose, so a click there is not "outside your canvas" and must never teleport you
  if (S.phase !== "BUILD") return "vote";
  if (!inRoom(i, fx, fz)) return "outside";
  if (fy < F) return "The slab - and everything under the arena - is off limits; the floor is your canvas";
  if (fy > F + C.HEIGHT) return "The floor is your canvas - no stacking blocks! aim at your room";
  if (!want || want === "Air") return "Hold a block to paint with it";
  // the tools + the spade are WHITELISTED, so they are not banned - but they are not paint
  // either: a spade is the brush-size dial, and it must never be painted or dig the floor
  if (ALLOW_ITEM[banBase(want)]) {
    if (SPADE_SIZE[banBase(want)]) return "Your spade sets the brush size - RIGHT click with it (it is not a paint colour)";
    if (banBase(want) === BUCKET) return "The bucket fills the enclosed spot with " + (st.lastPaint || C.DEF_PAINT) + " - it is not a paint colour";
    return "That is a tool - hold a block to paint with it";
  }
  if (isBanned(want)) return banMsg(want);
  const r = brushRect(i, fx, fz, brushSize(p));
  paintFill(p, i, r[0], r[1], r[2], r[3], want, defer);
  st.lastPaint = want;             // the bucket's colour: whatever you painted with last
  return "";
}
// the eraser: Sponge in hand, your own canvas, its own size, always undoable
function eraseAt(p, x, y, z, silent) {
  const st = pl(p), i = st.plot;
  if (i < 0 || x === undefined || x === null) return false;
  const fx = Math.floor(x), fz = Math.floor(z);
  if (!inRoom(i, fx, fz)) { if (!silent) say(p, "The eraser only works on your own canvas", "red"); return false; }
  const r = brushRect(i, fx, fz, eraserSize(p));
  const n = eraseRect(p, i, r[0], r[1], r[2], r[3], silent);
  // v18b: a stroke wipes many times a second, so the sound is rate-limited instead of per pixel
  if (n && !silent && S.t - (st.esndAt || -99) >= C.ERASE_SND_MS) { st.esndAt = S.t; snd(p, "bass"); }
  return n > 0;
}
// DRAG with the Sponge: bloxd's own break of a canvas pixel is let through (that is what
// keeps a held mouse streaming), the pixel is wiped now, and this job wipes it again on the
// next tick - so the eraser always wins, whatever the engine does with the break.
function deferErase(p, x, z) {
  const st = S.players[p];
  if (!st || st.plot < 0) return;
  const r = brushRect(st.plot, Math.floor(x), Math.floor(z), eraserSize(p));
  const i = st.plot;
  const job = function () {
    const now = S.players[p];
    if (!now || now.plot !== i) return;
    eraseAt(p, x, z, true);
  };
  job.plot = i;                                              // v19: so a spawn clean can drop it
  S.dq.push(job);
  if (S.dq.length > 400) S.dq.splice(0, S.dq.length - 400);   // never let it grow
}
// wipe the whole painting (the Compass undoes it as one step)
function clearRoom(p) {
  const st = pl(p), i = st.plot;
  if (i < 0) { say(p, "You have no room right now", "red"); return false; }
  const o = plotOrigin(i), cells = [];
  for (let x = o[0]; x < o[0] + C.PLOT; x++) {
    for (let z = o[2]; z < o[2] + C.PLOT; z++) {
      const want = pristineFloor(i, x, z);
      let cur = null;
      try { cur = api.getBlock(x, F, z); } catch (e) {}
      if (cur === null || cur === undefined || cur === "Unloaded" || cur === want) continue;
      cells.push([x, cur, z]);
    }
  }
  if (!cells.length) { say(p, "Your canvas is already clean", "gray"); return false; }
  stepPush(p, { t: "w", i: i, cells: cells });
  for (let k = 0; k < cells.length; k++) {
    const c = cells[k];
    try { api.setBlock(c[0], F, c[2], pristineFloor(i, c[0], c[2])); } catch (e) {}
  }
  S.edits[i] = {};
  say(p, "Canvas cleared (" + cells.length + " pixels) - the Compass (slot 9) undoes it", "aqua");
  return true;
}
// ---------------- v20: THE POINTS RESET ----------------
// In v18c the scoreboard (S.sc) only ever went UP: round 2 was added on top of round 1 and the
// total followed a player all session, so a lobby that had been open for an hour was won by
// whoever had been there longest instead of whoever painted best THIS game. Now the scoreboard
// is wiped at the start of every game - see C.RESET_POINTS in the config.
// ONLY THE POINTS GO. Coins, bought items, trails, auras, room styles and the "best room"
// record live on the player's account (the v19 save data) and are never touched here.
function pointsResetDue(atRound) {
  const r = (atRound === undefined ? S.round : atRound) | 0;
  const m = String(C.RESET_POINTS === undefined ? "round" : C.RESET_POINTS).toLowerCase();
  if (m === "round" || m === "rounds" || m === "every") return true;
  if (m === "game" || m === "games") {
    const per = Math.max(1, (C.ROUNDS | 0) || 3);
    return r <= 1 || ((r - 1) % per) === 0;
  }
  return false;                       // "off" (or anything else): the old behaviour
}
function resetPoints(why) {
  let had = 0;
  for (const n in S.sc) if (S.sc[n] > 0) { had = 1; break; }
  S.sc = {};                          // the scoreboard: everybody back on 0
  S.wins = {};                        // (leftover finals counters - wiped with it)
  S.buildTotals = {};                 // last game's per-room vote totals
  try {
    const ids = api.getPlayerIds();
    for (let i = 0; i < ids.length; i++) lbRow(ids[i]);   // push the 0 to every lobby scoreboard
  } catch (e) {}
  syncAll();
  if (had && why !== "quiet") tell("Scoreboard reset - this game starts at 0 points for everybody.", "aqua");
  return true;
}
// ---------------- STANDINGS + LEADERBOARD ----------------
function standings() {
  // v21: THE STANDINGS ARE THE PLAYERS WHO ARE HERE. The old loop added every name still left
  // in S.sc, so somebody who had gone stayed on the board - and could take one of the three
  // prize places, and looked like a player who was still in the round. dropScore() deletes the
  // score on leave, and this list is built from the players who are actually online.
  const rows = [], ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i], n = nm(p);
    rows.push({ p: p, name: n, pts: S.sc[n] || 0, build: S.best[n] || 0 });
  }
  rows.sort(function (a, b) { return b.pts - a.pts; });
  return rows;
}
function rankOf(p) {
  const rows = standings(), n = nm(p);
  for (let i = 0; i < rows.length; i++) if (rows[i].name === n) return i + 1;
  return 0;
}
function bestBuild() {
  let best = null;
  for (const n in S.best) if (S.best[n] > (best ? best.pts : -1)) best = { name: n, pts: S.best[n] };
  return best;
}
function lbInit(p) {
  try {
    api.setClientOption(p, "lobbyLeaderboardInfo", {
      name: { displayName: "Player" },
      score: { displayName: "Points", sortPriority: 1, sortOrder: "descending" }
    });
  } catch (e) {}
}
function lbRow(p) {
  try { api.setTargetedPlayerSettingForEveryone(p, "lobbyLeaderboardValues", { score: Math.round((S.sc[nm(p)] || 0) * 10) / 10 }, true); } catch (e) {}
}
function leaderboard(p, quiet) {
  const rows = standings();
  if (!quiet) say(p, "==== LEADERBOARD ====", "gold");
  if (!rows.length) { if (!quiet) say(p, "no scores yet", "gray"); return rows; }
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const r = rows[i];
    if (!quiet) say(p, (i + 1) + ". " + r.name + " - " + r.pts.toFixed(1) + " pts" + (r.build ? "  (best room " + r.build.toFixed(1) + ")" : ""), i === 0 ? "lime" : "aqua");
  }
  return rows;
}
// ---------------- THE REWARDING AURA BURST (1 second, top 3) ----------------
function auraBurst(p) {
  if (!p) return false;
  let prev = null, ok = false;
  try {
    const a = api.getAuraInfo(p);
    if (a && typeof a.level === "number") { prev = a.level; api.setAuraLevel(p, Math.max(C.AURA_LEVEL, prev + 1)); ok = true; }
  } catch (e) { ok = false; }
  if (!ok) {
    try {
      const d = api.applyAuraChange(p, 250);
      S.aura.push({ p: p, prev: -1, back: -(typeof d === "number" ? d : 0), at: S.t + C.AURA_SECS });
      ok = true;
    } catch (e2) { ok = false; }
  } else S.aura.push({ p: p, prev: prev, at: S.t + C.AURA_SECS });
  if (ok) { snd(p, "level_up"); fly(p, "TOP 3 - great build!", "#4ADE80"); }
  return ok;
}
function tickAura() {
  for (let i = S.aura.length - 1; i >= 0; i--) {
    const a = S.aura[i];
    if (S.t < a.at) continue;
    try { if (a.prev >= 0) api.setAuraLevel(a.p, a.prev); else api.applyAuraChange(a.p, a.back); } catch (e) {}
    S.aura.splice(i, 1);
  }
}
// ---------------- WELCOME + SIDEBAR ----------------
function themeLine() {
  if (!S.ready) return "Preparing the arena - one moment...";
  if (S.phase === "BUILD") return "THEME: " + S.theme.toUpperCase() + "   ·   " + secsLeft() + "s left";
  if (S.phase === "VOTE") return "VOTING: " + (S.voteList[S.voteIdx] ? nm(S.voteList[S.voteIdx]) + "'s room" : "") + "   ·   " + secsLeft() + "s";
  return "RESULTS   ·   next round in " + secsLeft() + "s";
}
function welcome(p) {
  const st = pl(p);
  say(p, "=========== PAINT A CANVAS " + VER + " ===========", "gold");
  say(p, "Your own 50x50 floor canvas - PAINT the theme on it!", "yellow");
  say(p, "WASD walk · LEFT click and HOLD = DRAG a stroke · RIGHT click = ONE dab (Sponge: right = eraser size)", "aqua");
  say(p, "RANGE IS UNLIMITED - paint the far side of your room. /paint on = paint by looking, no clicking.", "aqua");
  say(p, "Just AIM at the floor and click: no need to walk over to the pixel", "aqua");
  say(p, "Hotbar 1-5 = WOOLS: black, red, orange, yellow, blue - or hold ANY block for its colour (white is the floor)", "aqua");
  say(p, "6 = BUCKET: hold it and it says which colour - click to FILL the enclosed spot with it", "aqua");
  say(p, "7 = SPADE: RIGHT click it to change the brush size (wood 1x1, stone 2x2, iron 3x3, gold 5x5, diamond 7x7)", "aqua");
  say(p, "8 = SPONGE eraser | 9 = COMPASS undo | 10 = CLOCK redo", "aqua");
  say(p, "Hold ANY block (creative has them all) and that is your paint colour.", "gray");
  say(p, "Shop (B) -> Brush: brush size + eraser size, up to " + C.BRUSH_MAX + "x" + C.BRUSH_MAX, "gray");
  say(p, "When the timer ends you are taken to each canvas: HOLD the wool you rate", "yellow");
  say(p, "LEGENDARY 5 · EPIC 4 · GOOD 3 · OK 2 · POOP 1   (no vote = 2.5)", "yellow");
  say(p, "B = shop (Back to my room · Clear my painting · Floors + walls · Trails + auras · Help)", "aqua");
  say(p, "\uD83E\uDE99 COINS: +" + C.COIN_LOBBY + " every " + (C.COIN_PERIOD / 60) + " minutes you are in the lobby, +" + C.COIN_1ST + " / +" + C.COIN_2ND + " / +" + C.COIN_3RD +
    " for 1st / 2nd / 3rd place (" + C.PRIZE_MIN + "+ players in the round) - everything in the shop costs " + C.PRICE + ". Type /coins to see your balance.", "gold");
  say(p, "\uD83D\uDCBE Your coins, floors, walls, trails and auras are saved on your account - they are here when you rejoin" +
    (SAVE_OK ? " (and after a world restart)" : "") + ". /savedata lists what is stored.", "gray");
  say(p, "Three quick tutorial notes appear in the next few seconds - /tutorial replays it", "gray");
  say(p, themeLine(), "lime");
  themeHeading(p, false);        // only if this round's heading has not been shown yet
}
// how far the arena build got (shown in the sidebar before the game opens)
function buildPct() {
  if (!B.on) return 100;
  if (B.phase === "clean") return Math.floor(100 * B.cleanDone / Math.max(1, B.cleanTotal));
  if (B.phase === "build") return Math.floor(100 * B.placed / Math.max(1, B.total));
  if (B.blk && B.blk.length) return Math.floor(100 * B.vseen / B.blk.length);
  return 99;
}
// ---------------- THE SIDEBAR ----------------
// bloxd DOES have a sidebar: api.setClientOption(playerId, "RightInfoText", lines)
// where lines = [{ str, style: { color, fontSize, fontWeight } }]. That is what this
// is - styled, animated (spinner, blinking timer, rotating tip), rebuilt from the
// game state and only re-sent when something changed (or at least once a second so
// the clock is never stale). If a world rejects the option, the same content falls
// back to the top-right card and then to a quiet chat line every 20s.
const SB_SPIN = ["\u25D0", "\u25D3", "\u25D1", "\u25D2"];
// THE SIDEBAR'S SHAPE: every phase emits exactly SB_LINES lines and every line is kept inside
// SB_MAXW - and, because the tail rows never change length (SB_TIPS/SB_ROT are all authored to the
// same width), a phase's widest line is CONSTANT: so the box is as tight as the content allows
// (no wide empty margin), it does not resize while the tips rotate, and no line is ever cut mid-word.
const SB_MAXW = 20;                    // hard clip: no line is ever wider than this
const SB_LINES = 12;                   // every phase is padded to exactly this many lines
const SB_TIPS = [
  ["Click paints -", "hold = a stroke."],
  ["NO RANGE LIMIT:", "aim anywhere."],
  ["Right click too", "paints a pixel."],
  ["8 Sponge erases", "drag it along."],
  ["9 Compass undo,", "10 Clock redo."],
  ["6 = bucket: fill", "a closed area."],
  ["7 spade = size", "right click it."],
  ["Shop (B) brushes", "bigger sizes."],
  ["Custom Floors:", "the erase colour"],
  ["Clear my room:", "undo it after."],
  ["When timer ends", "hold a wool."],
  ["Paint the floor,", "walls are frame."]
];
// the tail rows: one-liners, rotating every 4 seconds
const SB_ROT = [
  "RANGE: whole room",
  "theme is at the top",
  "the game never ends",
  "paint everything",
  "SPONGE erases, drag",
  "COMPASS = undo",
  "CLOCK = redo",
  "6 = bucket: fill",
  "7 = spade: click it",
  "B opens the shop",
  "hold a wool to vote",
  "clear room = shop",
  "floor = your canvas"
];
// Every line gets its OWN bright colour: nothing is grey-on-dark any more (the old #9CA3AF rows
// were the "reeealy hard to see" ones) and no two rows share a hue.
const SB_C = {
  title: "#7DF9FF",   // the title + the rule under it
  gold:  "#FFD83D",   // the theme, and #1 in the standings
  white: "#FFFFFF",   // your own points
  dim:   "#BFDBFE",   // quiet rows - light blue, still readable (was grey #9CA3AF)
  green: "#4ADE80",   // the timer / the progress bar while it is healthy
  red:   "#FF6B6B",   // the timer under 30 s
  purple:"#C4B5FD",   // #2 and #3 in the standings
  cyan:  "#67E8F9",   // the vote screen's clock + the room being judged
  tip:   "#A7F3D0",   // the rotating tips (mint - was a dark grey)
  pink:  "#F0ABFC",   // the eraser size
  orange:"#FFB020",   // COINS
  sky:   "#7DD3FC",   // the brush size
  lime:  "#BEF264"    // the vote legend
};
function clip(t, n) { const x = String(t == null ? "" : t); return x.length > n ? x.slice(0, n) : x; }
function sbSpin() { return SB_SPIN[Math.floor(S.t * 4) % SB_SPIN.length]; }
function sbBlink(ms) { return Math.floor(S.t * (1000 / ms)) % 2 === 0; }
function sbBar(frac, width) {
  const w = width || C.SIDEBAR_BARS || 10;
  const filled = Math.round(Math.max(0, Math.min(1, frac)) * w);
  let out = "";
  for (let i = 0; i < w; i++) out += i < filled ? "\u2588" : "\u2591";
  return out;
}
function sbMmss(sec) {
  const m = Math.floor(Math.max(0, sec) / 60), r = Math.max(0, Math.ceil(sec)) % 60;
  return m + ":" + (r < 10 ? "0" : "") + r;
}
// one line. No padding here - sbFit() pads the whole block at the end, to the widest line.
function sbLine(str, color, size, bold) {
  return {
    str: clip(str == null ? "" : str, SB_MAXW),
    style: { color: color || SB_C.white, fontSize: (size || 14) + "px", fontWeight: bold ? "bold" : "normal" }
  };
}
function sbHead(L) {
  L.push(sbLine("\u2699 PAINT A CANVAS " + sbSpin(), SB_C.title, 17, true));
  L.push(sbLine("\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500", SB_C.title, 12, true));   // the rule under the title PINS the box width
}
function sbTip(L) {
  const t = SB_TIPS[Math.floor(S.t / 5) % SB_TIPS.length];
  L.push(sbLine("\uD83D\uDCA1 " + t[0], SB_C.tip, 12));
  L.push(sbLine("   " + t[1], SB_C.tip, 12));
}
// the tail rows: NO blank lines - short rotating tips instead, so the box has no empty block
function sbFill(L) {
  const n = Math.floor(S.t / 4);
  let k = 0;
  while (L.length < SB_LINES) {
    L.push(sbLine(SB_ROT[(n + k) % SB_ROT.length], SB_C.dim, 12));
    k++;
  }
  return L;
}
// pad every line to the widest line of THIS send: the box is as tight as the content allows and
// every row is exactly as wide as every other row (no resizing while a line changes)
function sbFit(L) {
  let w = 0;
  for (let i = 0; i < L.length; i++) if (L[i].str.length > w) w = L[i].str.length;
  for (let i = 0; i < L.length; i++) {
    let t = L[i].str;
    while (t.length < w) t += " ";
    L[i].str = t + "\n";
  }
  return L;
}
function sidebarLines(p) {
  const L = [];
  sbHead(L);
  if (!S.ready) {
    L.push(sbLine("ARENA " + buildPct() + "% " + sbSpin(), SB_C.gold, 16, true));
    L.push(sbLine("Theme: " + clip(S.theme ? S.theme.toUpperCase() : "-", 13), SB_C.white, 14, true));
    L.push(sbLine(B.phase === "clean" ? "clearing old arena" : (B.phase === "verify" ? "checking the blocks" : "placing " + fmtN(B.total || 0)), SB_C.sky, 12));
    L.push(sbLine("world builds itself", SB_C.dim, 12));
    L.push(sbLine("painting opens soon", SB_C.tip, 12));
    L.push(sbLine(S.bootPending ? "starting the arena" : (isAdmin(p) ? "or /test ready now" : "hold tight a moment"), SB_C.dim, 12));
    return sbFit(sbFill(L));
  }
  if (S.phase === "BUILD") {
    const left = secsLeft(), low = left <= 30 && sbBlink(500);
    L.push(sbLine("THEME: " + clip(S.theme.toUpperCase(), 13), SB_C.gold, 16, true));
    L.push(sbLine("\u23F1 " + sbMmss(left) + "  " + sbSpin(), low ? SB_C.red : SB_C.green, 15, low));
    L.push(sbLine(sbBar(left / C.BUILD_TIME, C.SIDEBAR_BARS), low ? SB_C.red : SB_C.green, 13, true));
    L.push(sbLine("You: " + scoreOf(p).toFixed(1) + " pts", SB_C.white, 14, true));
    L.push(sbLine("\uD83E\uDE99 " + coinsOf(p) + " coins", SB_C.orange, 13, true));
    L.push(sbLine("\uD83D\uDD8C brush " + brushSize(p) + "x" + brushSize(p) + " \uD83C\uDFAF " + C.RANGE, SB_C.sky, 13, true));
    L.push(sbLine("\uD83E\uDDFD eraser " + eraserSize(p) + "x" + eraserSize(p), SB_C.pink, 13, true));
    if (C.SIDEBAR_TIPS) sbTip(L);
    return sbFit(sbFill(L));
  }
  if (S.phase === "VOTE") {
    const owner = S.voteList[S.voteIdx], mine = S.curVotes[p], left = secsLeft();
    L.push(sbLine("\uD83D\uDC40 VOTING " + (S.voteIdx + 1) + "/" + S.voteList.length, SB_C.red, 15, true));
    L.push(sbLine(clip(owner ? nm(owner) : "?", 12) + "'s room", SB_C.cyan, 14, true));
    L.push(sbLine("\u23F1 " + left + "s  " + sbSpin(), left <= 5 ? SB_C.red : SB_C.cyan, 14, left <= 5));
    L.push(sbLine(sbBar(left / C.VOTE_TIME, C.SIDEBAR_BARS), SB_C.cyan, 13, true));
    L.push(sbLine(mine ? "voted: " + VOTE_NAMES[mine].toUpperCase() : "HOLD a wool to vote", mine ? SB_C.green : SB_C.tip, 13, true));
    L.push(sbLine("\uD83E\uDE99 " + coinsOf(p) + " coins", SB_C.orange, 13, true));
    L.push(sbLine("5 LEGENDARY 4 EPIC", SB_C.lime, 12));
    if (C.SIDEBAR_TIPS) sbTip(L);
    return sbFit(sbFill(L));
  }
  const rows = standings();
  L.push(sbLine("\uD83C\uDFC6 ROUND COMPLETE", SB_C.gold, 16, true));   // endless: no round numbers
  L.push(sbLine("next theme in " + secsLeft() + "s " + sbSpin(), SB_C.cyan, 14, true));
  L.push(sbLine(sbBar(secsLeft() / C.RESULTS_TIME, C.SIDEBAR_BARS), SB_C.cyan, 13, true));
  for (let i = 0; i < 3; i++) {
    if (i < rows.length) L.push(sbLine("#" + (i + 1) + " " + clip(rows[i].name, 9) + " " + rows[i].pts.toFixed(1), i === 0 ? SB_C.gold : SB_C.purple, 13, i === 0));
    else L.push(sbLine("#" + (i + 1) + "  ---", SB_C.dim, 12));
  }
  L.push(sbLine("You: " + scoreOf(p).toFixed(1) + " pts", SB_C.white, 13, true));
  L.push(sbLine("\uD83E\uDE99 " + coinsOf(p) + " coins", SB_C.orange, 13, true));
  L.push(sbLine("16 canvases done", SB_C.tip, 12));
  return sbFit(sbFill(L));
}
function cardColour() {
  if (!S.ready) return "#cbd5e1";
  if (S.phase === "BUILD") return "#7dd3fc";
  if (S.phase === "VOTE") return "#fca5a5";
  return "#fde047";
}
// keep a short one-liner for the top-right card fallback
function sidebarHead(p) {
  if (!S.ready) return "ARENA " + buildPct() + "%";
  if (S.phase === "BUILD") return "THEME: " + S.theme.toUpperCase() + "  \u00B7  " + secsLeft() + "s";
  if (S.phase === "VOTE") {
    const owner = S.voteList[S.voteIdx];
    return "VOTE " + (S.voteIdx + 1) + "/" + S.voteList.length + ": " + (owner ? nm(owner) : "?") + "  \u00B7  " + secsLeft() + "s";
  }
  return "ROUND COMPLETE  \u00B7  next in " + secsLeft() + "s";
}
// ONE SEND. Called every second (and on every phase/score change).
function card(p) {
  const st = pl(p);
  if (st.card === false) return false;
  const lines = sidebarLines(p);
  const sig = lines.map(function (l) { return l.str; }).join("|");
  const force = (st.sig === "") || (S.t - (st.sigAt || -9) >= 1);
  if (C.SIDEBAR && (force || st.sig !== sig)) {
    st.sigAt = S.t;
    let ok = false;
    try { api.setClientOption(p, "RightInfoText", lines); ok = true; } catch (e) { ok = false; }
    if (!ok) {
      // some worlds want plain strings instead of {str, style}
      try {
        const plain = [];
        for (let i = 0; i < lines.length; i++) plain.push(lines[i].str.replace(/\n$/, ""));
        api.setClientOption(p, "RightInfoText", plain); ok = true;
      } catch (e2) { ok = false; }
    }
    if (!ok) {
      // last resort: the top-right card (one line), then a quiet chat line
      let okc = true;
      try { api.sendTopRightHelper(p, "", sidebarHead(p) + "  \u00B7  " + lines[3].str.replace(/\n$/, ""), { duration: 1400, fontSize: "15px", color: cardColour() }); } catch (e3) { okc = false; }
      if (!okc && S.t - st.cardAt > C.CARD_FALLBACK) { st.cardAt = S.t; say(p, lines.map(function (l) { return l.str.replace(/\n$/, ""); }).join("  |  "), "aqua"); }
    }
    st.sig = sig;
  }
  let frac = 1, dur = 900;
  if (!S.ready) { frac = clamp01(buildPct() / 100); dur = 1200; }
  else if (S.phase === "BUILD") { frac = clamp01(secsLeft() / C.BUILD_TIME); dur = 1500; }
  else if (S.phase === "VOTE") frac = clamp01(secsLeft() / C.VOTE_TIME);
  else frac = clamp01(secsLeft() / C.RESULTS_TIME);
  try { api.progressBarUpdate(p, frac, dur); } catch (e) {}
  return true;
}
function cardAll() { const ids = api.getPlayerIds(); for (let i = 0; i < ids.length; i++) card(ids[i]); }
// v15b: the theme heading is shown ONCE per round. This is the whole rule: S.themeShown holds the
// round number whose theme has already been put on the screen, so a player who joins halfway
// through a round does NOT get the heading again (the sidebar still carries it, and /theme prints it
// in chat whenever you ask). The old "re-ping every N seconds" loop is gone; C.THEME_PING > 0 brings
// a reminder back without letting it repeat more than once per round.
function themeHeading(p, force) {
  if (!p) return false;
  if (!force && S.themeShown === S.round) return false;   // already shown this round
  S.themeShown = S.round;                                 // (one per round, whoever asks first)
  return fly(p, "Theme: " + S.theme, "#FFD83D");
}
function pingThemes() {
  if (!(C.THEME_PING > 0)) return;                        // 0 = never re-show it
  if (S.phase !== "BUILD" || S.themeShown === S.round) return;
  themeHeading(null, false) || null;
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) fly(ids[i], "Theme: " + S.theme, "#FFD83D");
}
// ---------------- PHASES ----------------
// Everything the world sets on a client once, on join and on every respawn/spawn: v15b turns the
// COORDINATE readout off (api.setClientOption(p, "hideCoordinates", true) - a real client option:
// "hides world and chunk coordinates regardless of the player's setting"). The world code itself
// never prints a coordinate either, so a player cannot read them off anywhere.
// ---------------- v23: THE SCREEN TINT ----------------
// cameraTint is an RGBA overlay ([r, g, b, a], every value 0..1, default null) drawn over the whole
// screen - the hotbar included - which is exactly how the "tinted hotbar" of those custom games is
// done without a texture pack. Ours follows the phase in colours that suit the arena: cool cyan
// while you paint, warm amber while you judge, gold for the results, a deeper blue while the arena
// builds. It is applied per player, only when it CHANGES (the signature below), and it never throws.
function tintHex(p) {
  const st = S.players[p];
  if (st && st.tintHex) return st.tintHex;             // ...unless they picked their own
  if (!S.ready) return C.TINT_BOOT;
  if (S.phase === "VOTE") return C.TINT_VOTE;
  if (S.phase === "RESULTS") return C.TINT_RESULT;
  return C.TINT_BUILD;
}
// v25: the colour of the HOTBAR. /hotbar #hex wins for the hotbar; with no /hotbar of their own a
// player's hotbar simply follows the screen colour, so /tint #hex still colours both - which is what
// most people mean by "tint my screen".
function hotHex(p) {
  const st = S.players[p];
  if (st && st.hotHex) return st.hotHex;
  return tintHex(p);
}
function applyTint(p, force) {
  const st = S.players[p];
  if (!st) return false;
  // v25: this is where BOTH are set - the hotbar background (inventoryColourOverride) and the
  // whole-screen wash (cameraTint). One signature covers both, so as long as neither changes
  // nothing is sent at all (this runs every tick, so that matters).
  const off = !C.TINT || !!st.noTint;
  const hotOff = !C.HOTBAR || !!st.noHot;
  const hex = tintHex(p), hhex = hotHex(p);
  const sig = (off ? "off" : hex + "|" + C.TINT_A) + " / " + (hotOff ? "hotoff" : hhex + "|" + C.HOTBAR_MODE) +
              (S.hotBad ? " / nobar" : "") + (S.tintBad ? " / nowash" : "");
  if (!force && st.tintSig === sig) return !off;
  st.tintSig = sig;
  let hot = false;
  // ---- the hotbar / inventory background ----
  if (!S.hotBad) {
    if (hotOff) { try { api.setClientOptionToDefault(p, "inventoryColourOverride"); } catch (e) {} }
    else {
      const rg = hexRGB(hhex), arr = [rg[0] / 255, rg[1] / 255, rg[2] / 255, 1];
      try {
        api.setClientOption(p, "inventoryColourOverride", C.HOTBAR_MODE === "rgb" ? arr : hhex);
        hot = true;
      } catch (e) {
        try {                                          // the other spelling, once, before giving up
          api.setClientOption(p, "inventoryColourOverride", C.HOTBAR_MODE === "rgb" ? hhex : arr);
          hot = true; C.HOTBAR_MODE = C.HOTBAR_MODE === "rgb" ? "hex" : "rgb";   // ...and stick to it
        } catch (e2) { S.hotBad = 1; cosErr("inventoryColourOverride", e2); }
      }
    }
  }
  // ---- the whole-screen wash ----
  if (S.tintBad) return hot;
  const wantWash = !off || (C.HOTBAR_FALLBACK && !hotOff && S.hotBad);
  try {
    if (!wantWash) { api.setClientOptionToDefault(p, "cameraTint"); return hot; }
    const rgb = hexRGB(hex);
    api.setClientOption(p, "cameraTint", [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, C.TINT_A]);
    return true;
  } catch (e) { S.tintBad = 1; cosErr("cameraTint", e); return hot; }
}
function tintAll(force) {
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) applyTint(ids[i], force);
  return ids.length;
}
function applyClientOptions(p) {
  if (C.HIDE_COORDS) { try { api.setClientOption(p, "hideCoordinates", true); } catch (e) {} }
  if (C.CREATIVE) {
    // v17: the creative client option = infinite blocks + the ability to FLY (that is the
    // "default fly orientation" the spawn view is built around). It is a per-player client option,
    // so it never changes the world's own gamemode.
    try { api.setClientOption(p, "creative", true); } catch (e) {}
    try { api.setClientOption(p, "flySpeedMultiplier", C.FLY_SPEED); } catch (e) {}
  }
  if (C.TOUCH_BUTTON) {
    // phones and tablets get one big button that does what a RIGHT click does on a PC: the bigger
    // touch targets make right-clicking awkward, so this is the shortcut. A player who does not
    // want it (a PC player, say) hides it with /touch off - that is per player, not per world.
    const st2 = S.players[p];
    if (st2 && st2.noTouch) { try { api.setClientOptionToDefault(p, "touchscreenActionButton"); } catch (e) {} }
    else { try { api.setClientOption(p, "touchscreenActionButton", C.TOUCH_BUTTON); } catch (e) {} }
  }
  applyTint(p, true);                            // v23: the screen wash (hotbar included)
  return true;
}
function enterGame(p, face) {
  applyClientOptions(p);
  const st = pl(p);
  if (S.order.indexOf(p) < 0) S.order.push(p);
  if (st.plot < 0) st.plot = freePlot();
  if (st.plot < 0) { say(p, "Every room is taken - you are spectating until one frees up", "yellow"); return false; }
  // v19: written at once (not queued) so the room can never be half-wiped when the player
  // starts painting - unless we are mid-vote, where the canvas on show is not ours to touch
  if (S.dirtyPlot[st.plot]) { resetPlot(st.plot, S.phase !== "VOTE"); S.dirtyPlot[st.plot] = 0; }
  if (S.sc[st.name] === undefined) S.sc[st.name] = 0;
  giveKitFor(p);
  tpHome(p, face === undefined ? true : face, true);   // spawn: own cube, half height, looking down
  applyClientOptions(p);                            // ...and again after the respawn teleport
  return true;
}
function leaveGame(p) {
  const st = S.players[p];
  if (st && st.plot >= 0) S.dirtyPlot[st.plot] = 1;
  delete S.hud[p];                 // their static lines go with them (nothing to tick any more)
  const k = S.order.indexOf(p);
  if (k >= 0) S.order.splice(k, 1);
  delete S.players[p];
  if (S.phase === "VOTE") {
    const owner = S.voteList[S.voteIdx];
    if (owner === p) S.endAt = Math.min(S.endAt, S.t + 3);   // don't linger on a gone builder
  }
}
function beginRound() {
  S.round++;                       // endless: no cap, no reset, no game over
  S.roundPeak = playersOnline();   // v16: the prize gate counts THIS round's lobby
  S.theme = nextWord();
  S.phase = "BUILD";
  S.endAt = S.t + C.BUILD_TIME;
  S.lastLeft = -1;
  S.voteList = []; S.voteIdx = -1; S.curVotes = {}; S.isFinal = false;
  if (pointsResetDue()) resetPoints("round");   // v20: a new game = a fresh scoreboard
  for (let i = 0; i < S.order.length; i++) {
    const p = S.order[i], st = S.players[p];
    if (!st || st.plot < 0) continue;
    giveBuildKit(p);
    tpHome(p, true, true);                         // v16: a new round starts with the same spawn view
    say(p, 'THEME: "' + S.theme.toUpperCase() + '" - paint it on your canvas!', "aqua");
    if (st.card) card(p);
  }
  tell('=== THEME: "' + S.theme.toUpperCase() + '"  ·  paint your canvas! ===', "gold");
  S.themeShown = S.round;                       // ...and that was this round's one heading
  flyAll("Theme: " + S.theme, "#FFD83D");
  sndAll("harp_pling");
  syncAll();
}
function startVoting() {
  S.phase = "VOTE";
  S.voteList = shuffle(S.order.filter(function (p) { return S.players[p] && S.players[p].plot >= 0; }));
  S.voteIdx = -1;
  S.poll = 0;
  for (let i = 0; i < S.order.length; i++) giveVoteKit(S.order[i]);
  tell("TIME'S UP!  ·  your inventory is the rating - HOLD a wool for each canvas:", "gold");
  tell("whatever you hold when the 15s end is your vote   ·   LEGENDARY 5 · EPIC 4 · GOOD 3 · OK 2 · POOP 1", "yellow");
  nextVote();
}
function finalizeVote() {
  if (S.voteIdx < 0 || S.voteIdx >= S.voteList.length) return;
  const owner = S.voteList[S.voteIdx];
  if (!S.players[owner]) return;
  let total = 0, cnt = 0;
  for (let i = 0; i < S.order.length; i++) {
    const q = S.order[i];
    if (q === owner) continue;
    cnt++;
    total += (S.curVotes[q] !== undefined ? S.curVotes[q] : 2.5);   // no vote = 2.5, like the real game
  }
  const n = nm(owner);
  S.sc[n] = (S.sc[n] || 0) + total;
  S.best[n] = Math.max(S.best[n] || 0, total);
  lbRow(owner);
  if (cnt) tell(n + "'s room: " + total.toFixed(1) + " points (avg " + (total / cnt).toFixed(1) + ")", "aqua");
  else tell(n + "'s room: no voters", "gray");
  syncAll();
}
function nextVote() {
  finalizeVote();
  S.voteIdx++;
  while (S.voteIdx < S.voteList.length && !S.players[S.voteList[S.voteIdx]]) S.voteIdx++;
  if (S.voteIdx >= S.voteList.length) { startResults(); return; }
  const owner = S.voteList[S.voteIdx];
  S.curVotes = {};
  S.endAt = S.t + C.VOTE_TIME;
  S.lastLeft = -1;
  const i = S.players[owner].plot, c = plotCenter(i);
  const ids = api.getPlayerIds();
  for (let k = 0; k < ids.length; k++) {
    const q = ids[k];
    const px = c[0] + ((k % 4) - 1.5) * 6, pz = c[2] + (Math.floor(k / 4) - 1.5) * 6;
    tp(q, px, F + 1, pz);
    // point their camera DOWN at the canvas they are judging, not up into the air
    aimFrom([px, F + 2.6, pz], [c[0], F - 1, c[2] + 0.01], q);
    if (q === owner) say(q, "This is YOUR room - the others are voting!", "gray");
    else if (!S.curVotes[q]) say(q, "HOLD the wool you rate it with  (LEGENDARY 5 · EPIC 4 · GOOD 3 · OK 2 · POOP 1)", "yellow");
    card(q);
  }
  tell("VOTE " + (S.voteIdx + 1) + "/" + S.voteList.length + ": " + nm(owner) + "'s room  ·  theme was " + S.theme.toUpperCase(), "gold");
  flyAll("Vote: " + nm(owner), "#67E8F9");
  sndAll("harp_pling");
}
function vote(p, n) {
  if (S.phase !== "VOTE") { say(p, "Not voting time", "red"); return false; }
  if (!(n >= 1 && n <= 5)) { say(p, "Vote with a wool: LEGENDARY 5 · EPIC 4 · GOOD 3 · OK 2 · POOP 1", "red"); return false; }
  const owner = S.voteList[S.voteIdx];
  if (!owner || !S.players[owner]) return false;
  if (p === owner && !soloNow()) { say(p, "You cannot vote for your own room!", "red"); return false; }
  S.curVotes[p] = n;
  fly(p, nm(p) + " votes " + VOTE_NAMES[n].toUpperCase(), "#67E8F9");
  say(p, "You voted " + VOTE_NAMES[n].toUpperCase() + " (" + n + " pts) on " + nm(owner) + "'s room", "aqua");
  snd(p, "harp_pling");
  return true;
}
// ---------------- THE 15s CELEBRATION + REPAINT ----------------
// v18: A PAINT ALWAYS WINS OVER A REPAINT THAT WAS QUEUED BEFORE IT. repaintCanvasOnly() queues
// its write (S.rq) and the queue drains a few ticks later, so a spawn-clean followed by a quick
// paint used to put the clean canvas back on top of the fresh paint. Everything a player writes
// (the brush, the bucket, the eraser) drops the stale queued ops for the pixels it is about to
// touch - on the CANVAS PLANE only, so a wall or slab write is never affected.
function dropQueued(i, x0, z0, x1, z1) {
  const rq = S.rq;
  if (!rq || !rq.length || S.rqi >= rq.length) return 0;
  let n = 0;
  for (let k = S.rqi; k < rq.length; k++) {
    const op = rq[k];
    if (!op || op[1] !== F || op[4] !== F) continue;                       // canvas plane only
    if (op[3] < x0 || op[0] > x1 || op[5] < z0 || op[2] > z1) continue;    // no overlap
    rq[k] = null;
    n++;
  }
  if (n) {
    const keep = rq.slice(S.rqi).filter(function (o) { return !!o; });
    S.rq = rq.slice(0, S.rqi).concat(keep);
    if (S.rq.length <= S.rqi) { S.rq = []; S.rqi = 0; }
    S.qDropped = (S.qDropped | 0) + n;
  }
  return n;
}
// v18: WIPE ONE PLAYER'S CANVAS - called on a real spawn (see tpHome). The undo history goes with
// it: every step in it points at pixels of the painting that no longer exists, so undoing after a
// clean would paint the old drawing right back.
function cleanCanvas(p, why) {
  const st = S.players[p];
  if (!st || st.plot < 0) return 0;
  const ed = S.edits[st.plot];
  const had = ed ? Object.keys(ed).length : 0;
  S.cleans = (S.cleans | 0) + 1;              // diagnostics: how many canvases a spawn has wiped
  // v19: nothing still in flight may land on top of the clean floor - a queued repaint or a
  // deferred drag stroke from BEFORE the rejoin would put the old painting straight back
  const o = plotOrigin(st.plot);
  dropQueued(st.plot, o[0], o[2], o[0] + C.PLOT - 1, o[2] + C.PLOT - 1);
  dropDeferred(st.plot);
  // had > 0 : a real painting is standing there - wipe it NOW, before the next click.
  // had = 0 : the code remembers nothing (fresh world, or blocks painted in an EARLIER
  //           session) - queue the repaint instead, so a round start with 16 players does
  //           not fire ~800 block writes inside one tick. Either way the room ends up clean.
  resetPlot(st.plot, had > 0);
  if (st.undo) st.undo.length = 0;
  if (st.redo) st.redo.length = 0;
  st.step = null; st.stepCells = 0; st.stepAt = -99;
  st.erCells = null; st.erPlot = -1; st.erAt = -99;
  st.ray = null; st.rayAt = -99;
  if (had && C.CLEAR_SAY) say(p, "\uD83E\uDDFC " + (why || "fresh spawn") + " - you start on a clean canvas", "aqua");
  return had;
}
// v19: throw away the deferred drag strokes belonging to one room (a stale one would put an
// old pixel back on a canvas that has just been wiped)
function dropDeferred(plot) {
  if (!S.dq || !S.dq.length) return 0;
  let n = 0;
  const keep = [];
  for (let i = 0; i < S.dq.length; i++) { if (S.dq[i].plot === plot) n++; else keep.push(S.dq[i]); }
  if (n) S.dq = keep;
  return n;
}
function resetPlot(i, now) {
  S.resets = (S.resets | 0) + 1;
  const ed = S.edits[i];
  if (ed) {
    const ks = Object.keys(ed);
    for (let j = 0; j < ks.length; j++) {
      const e = Number(ks[j]), x = decX(e), y = decY(e), z = decZ(e);
      if (y > F) qRect([x, y, z], [x, y, z], "Air");
    }
    S.edits[i] = {};
  }
  repaintCanvasOnly(i, now);   // the canvas only - the shell is not the players' to change
}
function resetAllRooms() {
  for (let i = 0; i < C.PLOTS; i++) resetPlot(i);
  S.dirtyPlot = {};
  return C.PLOTS;
}
function startResults() {
  S.phase = "RESULTS";
  S.endAt = S.t + C.RESULTS_TIME;
  S.isFinal = false;                                  // there is never a final round
  resetAllRooms();                                    // the maps are repainted in this window
  const rows = standings();
  saveAll();                              // v19: everything a player owns goes to their account
  const paying = prizesAllowed();              // v16: 5+ players in the lobby, or no prizes at all
  const prizes = payPrizes(rows);              // 20 / 15 / 10 coins, credited by name
  tell("=== ROUND COMPLETE ===", "gold");      // endless: the rounds are never numbered
  for (let i = 0; i < rows.length; i++) {
    const prize = (paying && i < 3) ? "  (+" + coinPrize(i) + " \uD83E\uDE99)" : "";
    tell((i + 1) + ". " + rows[i].name + " - " + rows[i].pts.toFixed(1) + " pts" + prize, i === 0 ? "lime" : "white");
  }
  if (!paying) tell("\uD83E\uDE99 " + prizeWhy() + " - everybody still plays for the score.", "gray");
  const best = bestBuild();
  if (best) tell("Best room so far: " + best.name + " (" + best.pts.toFixed(1) + " pts)", "aqua");
  if (pointsResetDue(S.round + 1)) tell("Points reset for the next game - everybody starts at 0 again.", "gray");
  for (let i = 0; i < Math.min(3, rows.length); i++) if (rows[i].p) auraBurst(rows[i].p);   // 1s reward burst
  if (rows.length) {
    flyAll(paying
      ? "#1 " + rows[0].name + " - +" + C.COIN_1ST + " coins  \u00B7  next theme in " + C.RESULTS_TIME + "s"
      : "#1 " + rows[0].name + "  \u00B7  next theme in " + C.RESULTS_TIME + "s", "#FFD83D");
  }
  sndAll("harp_pling");
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) { card(ids[i]); say(ids[i], "Rooms are being repainted - you go back to your own room for the next theme.", "gray"); }
  syncAll();
}
function syncPaintingShop(p) {
  if (!SHOP_OK) return false;
  const st = pl(p), b = brushSize(p), e = eraserSize(p);
  try { api.updateShopItemForPlayer(p, "Painting", "brush", { customTitle: "Brush size: " + b + "x" + b }); } catch (er) {}
  try { api.updateShopItemForPlayer(p, "Painting", "eraser", { customTitle: "Eraser size: " + e + "x" + e }); } catch (er) {}
  for (let i = 0; i < BRUSH_SIZES.length; i++) {
    const n = BRUSH_SIZES[i];
    try { api.updateShopItemForPlayer(p, "Painting", "br" + n, { isSelected: b === n }); } catch (er) {}
    try { api.updateShopItemForPlayer(p, "Painting", "er" + n, { isSelected: e === n }); } catch (er) {}
  }
  syncPurseShop(p);
  return true;
}
// ---------------- THE COIN COUNTER IN THE SHOP (v16 item 5) ----------------
// One tile per selling category (Cosmetics / Custom Walls / Custom Floors) whose TITLE is the
// player's own balance. Only written when the number actually changed, so a shop page that is
// open all round does not get spammed with updates.
const PURSE_CATS = ["Cosmetics", "Custom Walls", "Custom Floors"];
function syncPurseShop(p, force) {
  if (!SHOP_OK) return false;
  const st = S.players[p];
  if (!p || !st) return false;
  const n = coinsOf(p);
  if (!force && st.purseV === n) return false;
  st.purseV = n;
  for (let i = 0; i < PURSE_CATS.length; i++) {
    try {
      api.updateShopItemForPlayer(p, PURSE_CATS[i], "purse", {
        customTitle: "\uD83E\uDE99 " + n + (n === 1 ? " coin" : " coins"),
        description: "Your balance \u00B7 +" + C.COIN_LOBBY + " every " + (C.COIN_PERIOD / 60) + " min in the lobby \u00B7 " + C.PRIZE_MIN + "+ players in a round = prizes"
      });
    } catch (e) {}
  }
  return true;
}
function syncPurseAll(force) {
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) syncPurseShop(ids[i], force);
}
// ---------------- v19: SAVED PLAYER DATA ----------------
// Everything a player owns is kept on THEIR ACCOUNT instead of in the world's memory.
//   api.getPlayerDbValue(p, key)   /   api.setPlayerDbValue(p, key, value)
// are bloxd's own database calls and they "persist between sessions and between lobbies for
// custom games"; api.getPlayerDbId(p) is the permanent id behind them, so a rejoin (or even a
// rename) cannot lose anything.
// SAVED: coins, everything bought (floors / walls / trails / auras), what is being worn, the
// room style, the brush + eraser sizes and the best room score.
// If a world does not have those calls, the SAME data is kept in memory for as long as the
// lobby lives - so a rejoin still works, it just does not survive a world restart.
const SAVE_OK = (typeof api.setPlayerDbValue === "function" && typeof api.getPlayerDbValue === "function");
const SAVE_VER = 1;
const PROF = {};         // profile key -> the player's data (this IS the memory store)
const SAVE_AT = {};      // profile key -> S.t of the last database write
function profKey(p) {
  // v24: getPlayerDbId is a DATABASE call and this ran for every player on EVERY tick (tickSaves
  // -> saveProfile -> profKey). The id never changes while a player is in the world, so it is
  // read once and remembered on their state (which is thrown away when they leave).
  const st0 = S.players[p];
  if (st0 && st0.pk) return st0.pk;
  if (SAVE_OK) {
    try {
      const d = api.getPlayerDbId(p);
      if (d !== undefined && d !== null && d !== "") {
        if (st0) st0.pk = "db:" + String(d);
        return "db:" + String(d);
      }
    } catch (e) {}
  }
  const n = String(nm(p) || "").toLowerCase();
  return n ? "n:" + n : "";
}
function saveNum(v, def, lo, hi) {
  const x = Number(v);
  if (x !== x || !isFinite(x)) return def;
  return Math.max(lo, Math.min(hi, x));
}
// read it once per player per session and fill in the defaults for anything missing
function profileOf(p) {
  const k = profKey(p);
  if (!k) return null;
  if (PROF[k]) { PROF[k].name = nm(p); return PROF[k]; }
  let raw = null;
  if (SAVE_OK) { try { raw = api.getPlayerDbValue(p, C.SAVE_KEY); } catch (e) { raw = null; } }
  let o = null;
  if (raw !== null && raw !== undefined && raw !== "") { try { o = JSON.parse(String(raw)); } catch (e) { o = null; } }
  if (!o || typeof o !== "object") o = {};
  const pr = {
    v: SAVE_VER, name: nm(p),
    coins: saveNum(o.coins, 0, 0, C.COIN_MAX) | 0,
    owns: (o.owns && typeof o.owns === "object") ? o.owns : {},
    trail: typeof o.trail === "string" ? o.trail : "",
    aura: typeof o.aura === "string" ? o.aura : "",
    wall: typeof o.wall === "string" ? o.wall : WALL_BLOCK,
    floor: typeof o.floor === "string" ? o.floor : FLOOR_BLOCK,
    brush: saveNum(o.brush, C.DEF_BRUSH, 1, C.BRUSH_MAX) | 0,
    esize: saveNum(o.esize, C.DEF_BRUSH, 1, C.BRUSH_MAX) | 0,
    best: saveNum(o.best, 0, 0, 1e9),
    noTouch: o.noTouch ? 1 : 0,
    seen: o.seen ? 1 : 0,          // has this account been in this world before?
    want: 0
  };
  PROF[k] = pr;
  return pr;
}
// copy the saved data INTO the live game state (every join)
function loadProfile(p) {
  if (!C.SAVE_DATA) return null;
  const pr = profileOf(p);
  if (!pr) return null;
  const n = nm(p), st = pl(p);
  S.coins[n] = pr.coins | 0;
  S.owns[n] = pr.owns;
  if (!S.cos[n]) S.cos[n] = { trail: pr.trail, aura: pr.aura, at: 0, tagAt: -99 };
  else { S.cos[n].trail = pr.trail; S.cos[n].aura = pr.aura; }
  S.style[p] = { wall: pr.wall, floor: pr.floor, chk: 1 };
  st.brush = pr.brush; st.esize = pr.esize;
  st.noTouch = pr.noTouch; st.seen = pr.seen;
  if (pr.best) S.best[n] = Math.max(S.best[n] || 0, pr.best);
  return pr;
}
// ...and back out again, so what gets written is always what is live right now
function syncProfile(p) {
  const pr = profileOf(p);
  if (!pr) return null;
  const n = nm(p), st = S.players[p], c = S.cos[n], s2 = S.style[p];
  pr.name = n;
  pr.coins = S.coins[n] | 0;
  pr.owns = S.owns[n] || {};
  pr.trail = (c && c.trail) || "";
  pr.aura = (c && c.aura) || "";
  pr.wall = (s2 && s2.wall) || WALL_BLOCK;
  pr.floor = (s2 && s2.floor) || FLOOR_BLOCK;
  if (st) {
    pr.brush = brushSize(p); pr.esize = eraserSize(p);
    pr.noTouch = st.noTouch ? 1 : 0; pr.seen = st.seen ? 1 : 0;
  }
  pr.best = Math.max(pr.best || 0, S.best[n] || 0);
  return pr;
}
// write it (throttled: at most one write per player every C.SAVE_MIN seconds)
function saveProfile(p, force) {
  if (!C.SAVE_DATA) return false;
  const k = profKey(p);
  if (!k) return false;
  const pr = PROF[k] || profileOf(p);
  if (!pr) return false;
  if (!force && S.t - (SAVE_AT[k] || 0) < C.SAVE_MIN) { pr.want = 1; return false; }
  SAVE_AT[k] = S.t;
  pr.want = 0;
  syncProfile(p);
  if (!SAVE_OK) return false;                 // memory only - PROF is already up to date
  try { api.setPlayerDbValue(p, C.SAVE_KEY, JSON.stringify(pr)); return true; }
  catch (e) { return false; }
}
// call this the moment something a player owns changes
function markSave(p) { const pr = profileOf(p); if (pr) pr.want = 1; return saveProfile(p); }
function saveAll(force) {
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) saveProfile(ids[i], force);
  return ids.length;
}
function tickSaves() {
  if (!C.SAVE_DATA) return 0;
  let n = 0;
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i], k = profKey(p), pr = PROF[k];
    if (!pr) continue;
    if (pr.want || S.t - (SAVE_AT[k] || 0) >= C.SAVE_EVERY) { if (saveProfile(p)) n++; }
  }
  return n;
}
// erase a save (everybody for themselves; an admin can name somebody else)
function wipeSave(p) {
  const k = profKey(p);
  delete PROF[k]; delete SAVE_AT[k];
  if (SAVE_OK) { try { api.deletePlayerDbValue(p, C.SAVE_KEY); } catch (e) {} }
  return true;
}
// ---------------- COINS: the shop currency (a number, never an item) ----------------
function coinsOf(p) {
  const n = nm(p);
  if (!S.coins[n]) S.coins[n] = 0;
  return S.coins[n] | 0;
}
function coinPrize(place) { return place === 0 ? C.COIN_1ST : (place === 1 ? C.COIN_2ND : (place === 2 ? C.COIN_3RD : 0)); }
// credit coins. quiet = no chat line (the sidebar and the shop tile still tick over).
function addCoins(p, n, why, quiet) {
  const name = nm(p), v = Math.max(0, Math.min(C.COIN_MAX, (S.coins[name] | 0) + (n | 0)));
  S.coins[name] = v;
  markSave(p);                     // v19: straight onto the player's account
  syncPurseShop(p);                // v16: the coin counter in the shop follows the balance
  if (!quiet && p && n > 0) {
    say(p, "\uD83E\uDE99 +" + n + " coins" + (why ? " - " + why : "") + " (you have " + v + ")", "gold");
  }
  return v;
}
function coinsByName(name, n) {
  S.coins[name] = Math.max(0, Math.min(C.COIN_MAX, (S.coins[name] | 0) + (n | 0)));
  const q = findPlayer(name);                 // v19: keep their saved profile in step, if they are here
  if (q) markSave(q);
  return S.coins[name];
}
// spend. The OWNER never pays ("admin perms"): the shop says "free for the [Owner]".
function spendCoins(p, n, what) {
  if (isOwner(p)) {
    say(p, "\uD83E\uDE99 " + what + " - free for the [Owner] (your " + coinsOf(p) + " coins are untouched)", "gold");
    try { api.sendOverShopInfo(p, "[Owner]: " + what + " was free"); } catch (e) {}
    return true;
  }
  const have = coinsOf(p);
  if (have < n) {
    say(p, "\uD83E\uDE99 " + what + " costs " + n + " coins and you have " + have +
      " - win a round (+" + C.COIN_1ST + "/+" + C.COIN_2ND + "/+" + C.COIN_3RD + " for 1st/2nd/3rd, " + C.PRIZE_MIN + "+ players in the lobby) or stay in the lobby (+" + C.COIN_LOBBY + " every " + (C.COIN_PERIOD / 60) + " minutes).", "red");
    try { api.sendOverShopInfo(p, "Not enough coins (" + have + "/" + n + ")"); } catch (e) {}
    return false;
  }
  S.coins[nm(p)] = have - n;
  markSave(p);                     // v19: straight onto the player's account
  syncPurseShop(p);                // v16: the coin counter in the shop follows the balance
  say(p, "\uD83E\uDE99 -" + n + " coins for " + what + " (you have " + S.coins[nm(p)] + ")", "gold");
  try { api.sendOverShopInfo(p, what + " bought (-" + n + ")"); } catch (e) {}
  return true;
}
// The ONLY way to earn coins by staying in the lobby (v15b): +C.COIN_LOBBY every C.COIN_PERIOD
// seconds (2 coins every 2 minutes). Nothing else - no per-minute drip, no round bonuses.
function tickCoins(ms) {
  if (!C.COINS) return;
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i], st = S.players[p];
    if (!st || st.plot < 0) continue;
    st.playS = (st.playS || 0) + ms / 1000;
    while (st.playS >= C.COIN_PERIOD) {
      st.playS -= C.COIN_PERIOD;
      st.periods = (st.periods | 0) + 1;
      // the chat line every time (C.COIN_LOUD_PERIODS = 1), plus the sidebar balance
      const loud = (C.COIN_LOUD_PERIODS | 0) <= 0 || st.periods % (C.COIN_LOUD_PERIODS | 0) === 0;
      // v18 item 6: the line never counts the minutes you have waited - it states the RULE instead.
      // ("+2 coins - lobby bonus (every 2 min)" instead of "+2 coins - 4 minutes in the lobby".)
      addCoins(p, C.COIN_LOBBY, loud ? "lobby bonus (every " + (C.COIN_PERIOD / 60) + " min)" : "", !loud);
    }
  }
}
// the round prizes: 20 / 15 / 10. Credited by NAME, so a player who leaves mid-results still
// gets what they won; the chat line only goes to somebody who is still here.
// v16: ROUND PRIZES ONLY HAPPEN IN A ROUND WITH 5+ PLAYERS. S.roundPeak is the most players the
// lobby held at any moment of the round that just finished; below C.PRIZE_MIN nobody is paid, the
// results table carries no "coins" column and one line says why.
function prizesAllowed() { return !!C.COINS && (S.roundPeak | 0) >= (C.PRIZE_MIN | 0); }
function prizeWhy() {
  return "no coins this round - a round only pays out with " + C.PRIZE_MIN + "+ players (this one had " +
    (S.roundPeak | 0) + ")";
}
function payPrizes(rows) {
  if (!C.COINS) return [];
  if (!prizesAllowed()) return [];
  const out = [];
  for (let i = 0; i < Math.min(3, rows.length); i++) {
    const amt = coinPrize(i);
    if (amt <= 0) continue;
    const name = rows[i].name;
    coinsByName(name, amt);
    if (rows[i].p) syncPurseShop(rows[i].p);     // v16: winner's shop counter, if they are here
    out.push({ name: name, place: i + 1, coins: amt, total: S.coins[name] | 0 });
    if (rows[i].p && S.players[rows[i].p]) {
      say(rows[i].p, "\uD83E\uDE99 +" + amt + " coins for " + (i === 0 ? "1st" : (i === 1 ? "2nd" : "3rd")) + " place (you have " + (S.coins[name] | 0) + ")", "gold");
    }
  }
  return out;
}
// ---------------- COSMETICS: trails + auras ----------------
function cosOf(p) {
  const n = nm(p);
  if (!S.cos[n]) S.cos[n] = { trail: "", aura: "", at: 0, tagAt: -99 };
  return S.cos[n];
}
function cosName(key) {
  for (let i = 0; i < TRAILS.length; i++) if (TRAILS[i][0] === key) return TRAILS[i][1];
  for (let i = 0; i < AURAS.length; i++) if (AURAS[i][0] === key) return AURAS[i][1];
  return key;
}
function trailTexture(key) {
  for (let i = 0; i < TRAILS.length; i++) if (TRAILS[i][0] === key) return TRAILS[i][3];
  return "";
}
function trailName(key) {
  for (let i = 0; i < TRAILS.length; i++) if (TRAILS[i][0] === key) return TRAILS[i][1];
  return key;
}
function auraColour(key) {
  for (let i = 0; i < AURAS.length; i++) if (AURAS[i][0] === key) return AURAS[i][3];
  return "";
}
function ownsCos(p, key) { const n = nm(p); return !!(S.owns[n] && S.owns[n][key]); }
function markOwned(p, key) {
  const n = nm(p); if (!S.owns[n]) S.owns[n] = {}; S.owns[n][key] = 1;
  markSave(p);                 // v19: a buy is the one thing that must never be lost
}
// v17: one place that records WHY a cosmetic call failed, so "/test cos" can show it instead of
// the error disappearing into an empty catch.
function cosErr(what, e) {
  const msg = String((e && e.message) ? e.message : e);
  if (!S.cosErr) S.cosErr = [];
  if (S.cosErr.length < 6) S.cosErr.push(what + ": " + msg);
  return msg;
}
// one client/entity setting, never throwing, recording the first failure per setting
function cosSet(p, setting, value, includeNew) {
  try { api.setTargetedPlayerSettingForEveryone(p, setting, value, includeNew !== false); return true; }
  catch (e) { cosErr(setting, e); return false; }
}
// put a player's aura on their name, their body and the leaderboard.
// The owner's rank always wins over a bought aura.
// (v17/v18: the aura is written as nameColour + colorInLobbyLeaderboard + overlayColour (a soft
//  tint on the body) + multilineTextBox for the line under the name. That line carries the EXTRAS
//  only - the rank and the aura you wear - because bloxd's own name plate already shows the name,
//  and repeating it there is what looked wrong.)
function applyCos(p, force) {
  const st = S.players[p];
  if (!st) return false;
  const c = cosOf(p), owner = C.RANK_STYLE && isOwner(p);
  const colour = owner ? C.OWNER_COLOUR : auraColour(c.aura);
  const hex = owner ? "#FFD83D" : (AURA_HEX[c.aura] || "");
  if (force || c.appliedColour !== colour || c.appliedHex !== hex || S.t - (c.tagAt || -99) > C.COS_REAPPLY) {
    c.appliedColour = colour;
    c.appliedHex = hex;
    c.tagAt = S.t;
    cosSet(p, "nameColour", colour || "default");                 // the name tag colour (valid enum)
    cosSet(p, "colorInLobbyLeaderboard", hex || "");               // the leaderboard colour
    if (C.AURA_GLOW) cosSet(p, "overlayColour", hex ? hex + C.AURA_ALPHA : "");   // ...and a body glow
    if (C.RANK_STYLE) {
      // v18 item 1: THE NAME IS NOT REPEATED HERE. bloxd draws the player's name on the plate above
      // their head already, so this line is "[Owner] \u2605 Lime Aura" - the rank and the aura you
      // are wearing - instead of "[Owner] \u2605 L0ne_Surviv0r" next to a plate that says
      // L0ne_Surviv0r. No rank and no aura = no line at all.
      const rank = rankTag(p);
      const aname = c.aura ? cosName(c.aura) : "";
      const star = (aname || rank || owner) ? "\u2605 " : "";
      const label = ((rank ? rank + " " : "") + star + aname).trim();
      if (label) {
        cosSet(p, "multilineTextBox", {
          content: [{ str: label, style: { color: hex || "#FFFFFF", fontWeight: "bold" } }],
          backgroundColor: "#00000000"
        });
      } else cosSet(p, "multilineTextBox", "");
    }
  }
  if (C.AURA_LIGHT) cosLight(p, c.aura);      // v18: the aura's own glow (no particles needed)
  return true;
}
// ---------------- PARTICLES (v18) ----------------
// The shape below is copied from a cosmetics file from another bloxd game (the owner sent it over),
// because that one is *proven* to draw: colours as [r, g, b, a] with r/g/b from 0-255, the gradient
// written { timeFraction, minColor, maxColor }, a real engine texture, an emission box wide enough
// to be seen, and a gentle upward drift. v17 sent colorGradients as [{ color: [r,g,b] }] with
// 0.14-size particles - if a world refuses that shape the whole call throws and the trail is
// invisible, which is exactly what was happening.
function hexRGB(hex) {
  const t = String(hex || "").replace("#", "");
  const f = t.length === 3 ? t[0] + t[0] + t[1] + t[1] + t[2] + t[2] : t;
  const v = parseInt(f, 16);
  if (isNaN(v)) return [255, 255, 255];
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
function colorPair(rgb) {
  const r = rgb[0] | 0, g = rgb[1] | 0, b = rgb[2] | 0;
  if (r < 50 && g < 50 && b < 60) return { min: [35, 35, 45, 0.95], max: [70, 70, 90, 1] };   // a dark aura
  return {
    min: [r, g, b, 0.9],
    max: [Math.min(255, Math.round(r * 1.2 + 30)), Math.min(255, Math.round(g * 1.2 + 30)),
          Math.min(255, Math.round(b * 1.2 + 30)), 1]
  };
}
// v21: WHO SEES A COSMETIC BURST. playParticleEffect's second argument is clientPredictedBy:
// the effect is then played on every client EXCEPT that player's own (bloxd's words: "only on
// clients where that player is not invisible, transparent, or themselves"). Returning the
// player id therefore hides the burst from their own first-person view while everybody else
// still sees the trail / aura on them. C.COS_SELF is the fraction they still get:
//   0 = none (third person only)  -  0.25 = every 4th burst  -  1 = all of them (the old way)
// /cos off sets st.noCos and hides every burst from that player whatever C.COS_SELF says.
function cosSelf(p) {
  if (S.cosForce) return undefined;                 // /test cos: the tester always sees it
  const st = S.players[p];
  if (!st || st.noCos) return p;
  const f = Number(C.COS_SELF);
  if (!(f > 0)) return p;                           // 0 (or missing) = third person only
  if (f >= 1) return undefined;                     // 1 (or more) = the old behaviour
  st.cosN = (st.cosN | 0) + 1;
  const every = Math.max(1, Math.round(1 / f));     // 0.25 -> every 4th burst
  return (st.cosN % every === 0) ? undefined : p;
}
// ONE complete TempParticleSystemOpts, in the shape that works
function particleBurst(q, rgb, o) {
  const cp = colorPair(rgb);
  return {
    dir1: [-1, -0.2, -1], dir2: [1, 1.5, 1],
    pos1: [q[0] - o.span, q[1] + 0.1, q[2] - o.span], pos2: [q[0] + o.span, q[1] + o.lift, q[2] + o.span],
    texture: o.texture,
    minLifeTime: 0.4, maxLifeTime: 0.9,
    minEmitPower: 0.8, maxEmitPower: 2.2,
    minSize: o.size, maxSize: o.size * 1.9,
    manualEmitCount: o.count,
    gravity: [0, 2.5, 0],
    colorGradients: [{ timeFraction: 0, minColor: cp.min, maxColor: cp.max }],
    velocityGradients: [{ timeFraction: 0, factor: 1.2, factor2: 1.2 }],
    blendMode: 1,
    hideDist: C.TRAIL_HIDE
  };
}
// the textures PARTCLES.md lists (and that the other game uses): a refused one costs ONE call, then
// it is remembered and skipped for the rest of the session
const TRAIL_TEX = ["glint", "square_particle", "bubble"];
// THE TRAIL: the trail's own texture first, then the known-good list, then a real in-engine
// presetId (presetId + pos1 + pos2 only). Whatever refuses is recorded, so "/test cos" shows it.
function trailBurst(p, q, key) {
  if (S.noParticles) return 0;
  const col = TRAIL_TINT[key] || [255, 255, 255];
  const list = [trailTexture(key) || "generic_2", "generic_2"].concat(TRAIL_TEX);
  for (let i = 0; i < list.length; i++) {
    const tex = list[i];
    if (S.trailBad && S.trailBad[tex]) continue;
    try {
      api.playParticleEffect(particleBurst(q, col, { span: 1.1, lift: 2.0, texture: tex, size: 0.42, count: C.TRAIL_COUNT }), cosSelf(p));
      S.trailN = (S.trailN | 0) + 1;
      S.trailTex = tex;
      S.trailPreset = 0;
      return 1;
    } catch (e) {
      if (!S.trailBad) S.trailBad = {};
      S.trailBad[tex] = 1;
      cosErr("texture/" + tex, e);
    }
  }
  try {
    const pid = TRAIL_PRESET[key] || "aura";
    api.playParticleEffect({ presetId: pid, pos1: [q[0], q[1] + 0.1, q[2]], pos2: [q[0], q[1] + 1.6, q[2]] }, cosSelf(p));
    S.trailN = (S.trailN | 0) + 1;
    S.trailPreset = 1;
    S.trailTex = "preset:" + pid;
    return 1;
  } catch (e2) {
    cosErr("preset/" + (TRAIL_PRESET[key] || "aura"), e2);
    S.noParticles = 1;                 // every form refused: stop trying (and say so in /test cos)
  }
  return 0;
}
// AN AURA BURST: bigger, rising, in the aura's own colour - this is what makes an aura look like an
// aura and not just a coloured name. It fires on its own timer, so it does not need you to move.
function cosAuraBurst(p, q, key) {
  if (S.noParticles) return 0;
  const rgb = hexRGB(AURA_HEX[key] || "#7DF9FF");
  try {
    api.playParticleEffect(particleBurst(q, rgb, { span: 1.3, lift: 2.4, texture: "generic_2", size: C.AURA_SIZE, count: C.AURA_COUNT }), cosSelf(p));
    S.auraN = (S.auraN | 0) + 1;
    S.auraTex = "generic_2";
    return 1;
  } catch (e) { cosErr("aura/" + key, e); }
  try {
    api.playParticleEffect({ presetId: "aura", pos1: [q[0] - 0.6, q[1] + 0.1, q[2] - 0.6], pos2: [q[0] + 0.6, q[1] + 2.1, q[2] + 0.6] }, cosSelf(p));
    S.auraN = (S.auraN | 0) + 1;
    S.auraTex = "preset:aura";
    return 1;
  } catch (e2) { cosErr("auraPreset", e2); }
  return 0;
}
// THE AURA LIGHT: the one cosmetic effect that cannot fail. A coloured light around the player
// (heldLightColourOverride + range + cone) - no particles involved at all - so an equipped aura is
// visible even in a world where particle systems are refused. Sent only when it CHANGES.
function cosLight(p, key) {
  const st = S.players[p];
  if (!st || !C.AURA_LIGHT) return false;
  const sig = key || "-";
  if (st.lightSig === sig) return !!key;
  st.lightSig = sig;
  const o = {
    heldLightColourOverride: key ? (AURA_HEX[key] || "#7DF9FF") : null,
    heldLightRangeOverride: key ? C.AURA_LIGHT_RANGE : null,
    heldLightConeAngleOverride: key ? C.AURA_LIGHT_CONE : null
  };
  try { api.setClientOptions(p, o); return !!key; }
  catch (e) { cosErr("setClientOptions/light", e); return false; }
}
// the trail: a particle burst at the player every TRAIL_EVERY seconds
function tickCos() {
  if (S.t - (S.cosAt || -9) < 0.1) return 0;      // one cheap pass every 100 ms
  S.cosAt = S.t;
  let n = 0;
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i], st = S.players[p];
    if (!st || st.plot < 0) continue;
    applyCos(p, false);
    const c = cosOf(p);
    // v18: an equipped AURA bursts on its own timer - it is not a trail, it does not need you to
    // move, and it works whether or not you also own a trail.
    if (c.aura && S.t - (c.auAt || 0) >= C.AURA_EVERY) {
      c.auAt = S.t;
      let aq = null;
      try { aq = api.getPosition(p); } catch (e) {}
      if (aq) n += cosAuraBurst(p, aq, c.aura);
    }
    if (!c.trail) continue;
    if (S.t - (c.at || 0) < C.TRAIL_EVERY) continue;
    c.at = S.t;
    let q = null;
    try { q = api.getPosition(p); } catch (e) {}
    if (!q) continue;
    n += trailBurst(p, q, c.trail);
  }
  return n;
}
// the arena page is ADMIN ONLY: hide it for everybody else (and refuse the click as the backstop)
const ADMIN_SHOP_KEYS = ["reset", "rebuild", "repair", "clean", "full", "speed"];
// the commands that touch the map / the build / the test tools: admins only
// v21: /skip ends a phase early and /status dumps the build's internals - both used to be open
// to everybody. Everything in this list is refused (and never shown) to a normal player.
const ADMIN_CMDS = { test: 1, arena: 1, rebuild: 1, reset: 1, clean: 1, verify: 1, skip: 1, status: 1 };
// find an online player from a name OR an id (the admin /coins give uses it). Forgiving on
// purpose: case, spaces and underscores are ignored, and a unique prefix is enough ("dood" finds
// "doodlingggg") - a typo is a much more likely reason for "no player found" than a real miss.
function normName(x) { return String(x == null ? "" : x).toLowerCase().replace(/[^a-z0-9]/g, ""); }
function findPlayer(who) {
  const ids = api.getPlayerIds();
  const raw = String(who == null ? "" : who).toLowerCase(), w = normName(who);
  if (!w) return null;
  for (let i = 0; i < ids.length; i++) if (String(ids[i]).toLowerCase() === raw) return ids[i];
  let partial = null;
  for (let i = 0; i < ids.length; i++) {
    const n = normName(nm(ids[i]));
    if (n === w) return ids[i];
    if (n.indexOf(w) === 0 && partial === null) partial = ids[i];
  }
  return partial;
}
// the names of everybody in the world right now (for the "who did you mean?" line)
function onlineNames() {
  const out = [], ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) out.push(nm(ids[i]));
  return out;
}
function syncAdminShop(p) {
  if (!SHOP_OK) return false;
  const ok = isAdmin(p);
  for (let i = 0; i < ADMIN_SHOP_KEYS.length; i++) {
    try { api.updateShopItemForPlayer(p, "Build", ADMIN_SHOP_KEYS[i], { hidden: !ok }); } catch (e) {}
  }
  return ok;
}
// once per tick: keep stripping the explosive recipes, and clear a banned item from a hand
function tickBans() {
  const ids = api.getPlayerIds();
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i], st = S.players[p];
    if (!st || st.plot < 0) continue;
    banCraft(p);                                        // recipes only, never inventory items
    banScan(p);                                         // two inventory slots a tick (find OR tell)
    banHeld(p);                                         // ...and the held slot is checked every tick
    if (!C.BAN_KEEP) {
      banSweep(p);                                      // the name lap, 4 names a tick, as a net
      if ((S.ticks & 3) === 0) stripBanned(p);
    }
    if (C.SHELL_LOCK && (!st.lockAt || S.t - st.lockAt > 60)) shellLock(p);   // keep it applied
  }
}
function syncAll() {
  const ids = api.getPlayerIds();
  if (!S.syncSig) S.syncSig = {};
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i];
    lbRow(p);                                   // the scoreboard row is one call - always worth it
    // v24: the SHOP tiles are only rewritten when what they SHOW has actually changed (brush,
    // eraser, coins, what you own, what you wear, your room style). This used to push about 42
    // tile updates per player on every sync - at 16 players that was a big slice of the tick.
    const st4 = pl(p), c4 = cosOf(p), s4 = styleOf(p), o4 = S.owns[nm(p)];
    const sig = [st4 ? brushSize(p) : 0, st4 ? eraserSize(p) : 0, coinsOf(p),
                 o4 ? Object.keys(o4).join(",") : "",
                 c4 ? (c4.trail + "/" + c4.aura) : "",
                 s4 ? (s4.wall + "/" + s4.floor) : ""].join("|");
    if (S.syncSig[p] === sig) continue;
    S.syncSig[p] = sig;
    syncPaintingShop(p); syncOwnShop(p);
  }
  // v21: sweep out any score left behind by a name that is not in the world. dropScore() clears
  // it on leave; this catches the rest (a name credited by /coins give, a world that never fired
  // the leave callback). The board is therefore always exactly "the players who are here" -
  // nobody can hold a place, or one of the three prizes, from outside the lobby.
  const seen = {};
  for (let i = 0; i < ids.length; i++) seen[nm(ids[i])] = 1;
  for (const n in S.sc) if (!seen[n]) delete S.sc[n];
}
// ---------------- GAME LOOP (one universal timer, never waits for players) ----------------
function tickBuild() {
  // a running build/verify owns the players: it hops them onto the chunk it needs
  // loaded and reads it on the next tick, so the pull-back must not drag them home
  // between those two ticks (that used to freeze every verify on its first hop).
  // Outside a build everybody is pulled back to their own room every tick.
  for (let i = 0; !B.on && i < S.order.length; i++) {
    // v24: this check reads a POSITION for every player on every tick. Every other tick is
    // plenty - the pull-back still lands within half a second.
    if ((S.ticks % (C.PULL_TICKS || 1)) !== 0) break;
    const p = S.order[i], st = S.players[p];
    if (!st || st.plot < 0) continue;
    if (S.free[p] && S.t < S.free[p]) continue;         // /test tp free-roam
    let pos = null;
    try { pos = api.getPosition(p); } catch (e) {}
    if (!pos) continue;
    const o = plotOrigin(st.plot);
    if (pos[0] < o[0] - 0.5 || pos[0] > o[0] + C.PLOT - 0.5 || pos[2] < o[2] - 0.5 || pos[2] > o[2] + C.PLOT - 0.5 ||
        pos[1] < F - 1 || pos[1] > F + C.HEIGHT + 3) {
      tpHome(p);
    }
  }
  const left = secsLeft();
  if (left !== S.lastLeft) {
    S.lastLeft = left;
    if (left === 120 || left === 60 || left === 30 || left === 10) tell(left + " seconds left!", "yellow");
    if (left <= 5 && left > 0) { flyAll(String(left), "#FF6B6B"); sndAll("bass"); }
  }
  if (S.t >= S.endAt) { tell("TIME'S UP!", "red"); flyAll("TIME'S UP!", "#FF6B6B"); startVoting(); }
}
function tickVote() {
  S.poll++;
  if (S.poll >= 4) {
    S.poll = 0;
    const owner = S.voteList[S.voteIdx];
    for (let i = 0; i < S.order.length; i++) {
      const q = S.order[i];
      if (q === owner && !soloNow()) continue;
      const h = heldName(q);
      if (h && VOTE_PTS[h] !== undefined && S.curVotes[q] !== VOTE_PTS[h]) {
        S.curVotes[q] = VOTE_PTS[h];
        fly(q, VOTE_TIER[h] + "  +" + VOTE_PTS[h], "#A3E635");
        say(q, "You voted " + VOTE_LABEL[h].toUpperCase() + " (" + VOTE_PTS[h] + " pts)", "aqua");
        snd(q, "harp_pling");
      }
    }
  }
  const left = secsLeft();
  if (left !== S.lastLeft) {
    S.lastLeft = left;
    if (left <= 5 && left > 0) flyAll(String(left), "#FF6B6B");
  }
  if (S.t >= S.endAt) nextVote();
}
globalThis.tick = function (ms) {
  S.t += ms / 1000;
  S.ticks++;
  tickSaves();                                 // v19: write any player data that has changed
  if (S.bootPending && S.t >= S.bootAt) {
    // STAGED BOOT: right after a paste NOTHING is loaded yet, so probing straight
    // away used to say "no arena" on a perfectly good arena and start a full
    // rebuild. Now the players are hopped into the arena first (which loads those
    // chunks), then the witnesses are read. Up to 4 tries, 1.2s apart.
    try {
      if (!S.theme) S.theme = nextWord();
      if (S.t >= (S.probeAt || 0)) {
        const step = S.probeStep || 0;
        S.probeStep = step + 1;
        S.probeAt = S.t + 1.2;
        const ids = api.getPlayerIds();
        if (ids.length) {
          const c = plotCenter((step * 4) % C.PLOTS);
          for (let i = 0; i < ids.length; i++) tp(ids[i], c[0], c[1] + 1, c[2]);
        }
        if (C.CANVAS_ONLY_BOOT && arenaExists()) {
          S.bootPending = false;
          tell("Arena found - repainting the canvases, no rebuild needed.", "aqua");
          canvasJob(null, false);
        } else if (step >= 3) {
          S.bootPending = false;
          tell("Building the arena (this runs once) - you can walk around while it lands.", "aqua");
          startArenaBuild(null, { clean: C.CLEAN_MODE === "always", build: true, verify: true, full: true });
        }
      }
    } catch (e) {
      S.bootPending = false;
      tell("Could not read the world (" + (e && e.message ? e.message : e) + ") - building the arena instead.", "yellow");
      try { startArenaBuild(null, { clean: false, build: true, verify: true, full: true }); } catch (e2) {}
    }
  }
  engineTick();
  hoverTick();                                 // v17: the spawn hover (every phase, so it can never
                                               // leave somebody floating when the round moves on)
  tickAura();
  hudTick();                                   // clear the static on-screen lines that ran out
  if (S.ready) tutTick();
  if (!S.ready) {
    // WATCHDOG: a paste must never be able to sit on the "ARENA ..." screen for ever
    // (an unloaded probe, a plan that threw, a build whose far chunks never arrive).
    // Past C.BOOT_MAX / C.BUILD_MAX the game just starts; /test rebuild can finish
    // the arena afterwards.
    const maxTicks = C.BOOT_MAX * C.TICKS_PER_SEC;
    if (S.bootPending && (S.t - S.bootAt > C.BOOT_MAX || S.ticks - S.bootTicks > maxTicks)) {
      S.bootPending = false;
      tell("The arena check took too long - starting the game now (use /test rebuild if the arena looks wrong).", "yellow");
    }
    if (S.bootPending) { if (S.t - S.cardAt >= 1) { S.cardAt = S.t; cardAll(); } return; }
    if (B.on && (S.t - (B.startT || 0) > C.BUILD_MAX || S.ticks - (B.startTicks || 0) > C.BUILD_MAX * C.TICKS_PER_SEC)) {
      tell("The build is taking too long - starting the game now (the arena can be finished with /test rebuild).", "yellow");
      finishBuild(false, "timeout");
    }
    if (!B.on) { S.ready = true; beginRound(); }             // arena exists -> the game runs forever
    else if (S.t - S.cardAt >= 2) { S.cardAt = S.t; cardAll(); }
    return;
  }
  if (S.phase === "BUILD" || S.phase === "VOTE") {
    const here = playersOnline();
    if (here > (S.roundPeak | 0)) S.roundPeak = here;
  }
  if (S.phase === "BUILD") tickBuild();
  else if (S.phase === "VOTE") tickVote();
  else if (S.t >= S.endAt) beginRound();
  if (S.t - S.cardAt >= 1) { S.cardAt = S.t; cardAll(); }
  if (S.t - S.standAt >= (C.SYNC_EVERY || 3)) { S.standAt = S.t; syncAll(); }
  flushEraseQuiet();                           // v16: close an eraser stroke that has stopped
  tickCoins(ms);                               // +coins for time in the lobby
  dragTick();                                  // v18b: the strokes the world is painting itself
  tickCos();                                   // trails + name colours
  tintAll();                                   // v23: the screen wash (only sent when it changes)
  tickBans();
  if (S.ready) shellGuard();
  pingThemes();
};
// ---------------- PLAYER CALLBACKS ----------------
globalThis.onPlayerJoin = function (p) {
  initShop();
  pl(p);
  const PR = loadProfile(p);                              // v19: coins / buys / style from storage
  styleOf(p); syncStyleShop(p); syncPurseShop(p, true); syncOwnShop(p);
  // the cap counts EVERYBODY in the world, not just the players in a game: somebody who
  // used /leave still holds a slot (and a room), so a 17th player must not slip in
  let here = 1;
  try { here = api.getPlayerIds().length; } catch (e) {}
  if (here > C.MAX_PLAYERS) {
    say(p, "This lobby is full - " + C.MAX_PLAYERS + " painters max. Try again in a moment.", "red");
    try { api.kickPlayer(p, "Lobby full (" + C.MAX_PLAYERS + " players max)"); } catch (e) {}
    return;
  }
  enterGame(p, true);
  welcome(p);
  tutStart(p, true);                                  // the 3-prompt tour of the controls
  lbInit(p);
  lbRow(p);
  if (PR && PR.seen) say(p, "\uD83D\uDCBE Welcome back - your coins, cosmetics and room style are just as you left them.", "aqua");
  if (PR) { PR.seen = 1; const st0 = S.players[p]; if (st0) st0.seen = 1; saveProfile(p, true); }
  // ...and put the saved floor + wall back on the room itself (never mid-vote: that canvas is
  // the one everybody is judging)
  if (C.SAVE_DATA && S.phase !== "VOTE") {
    const sty2 = styleOf(p);
    if (sty2.wall !== WALL_BLOCK || sty2.floor !== FLOOR_BLOCK) applyRoomStyle(p, true, "both");
  }
  syncPaintingShop(p);
  syncAdminShop(p);                                   // the arena page is admin-only
  applyCos(p, true);                                  // name colour + name tag (rank / aura)
  if (isOwner(p)) {
    // the owner is announced with their rank, and knows what they can do
    tell("\uD83D\uDC51 [Owner] " + nm(p) + " joined the game", "gold");
    say(p, "\uD83D\uDC51 Welcome back, [Owner] " + nm(p) + " - full admin control: /test tools, /arena, /reset, the Build shop page and the map rebuilds are yours only. Your name is shown with the [Owner] rank.", "gold");
    say(p, "\uD83C\uDF81 GIVING COINS:  /give <player> <amount>   (e.g. /give " + (onlineNames()[0] || "doodle") + " 100)", "gold");
    say(p, "Also: /give all 100 (everyone) · /give me 100 · /pay <player> 100 · the same as /coins give <player> <amount>. Type it with no name and it lists who is online.", "yellow");
  } else if (isAdmin(p)) {
    tell("\uD83D\uDEE1 [Admin] " + nm(p) + " joined the game", "aqua");
    say(p, "\uD83D\uDEE1 [Admin] " + nm(p) + " - you have the admin tools (they are hidden for everyone else).", "aqua");
  }
  if (C.SHELL_LOCK) shellLock(p);
  card(p);
};
// v21: A LEAVER TAKES THEIR SCOREBOARD SLOT WITH THEM. The row, the points, the vote they had
// in and any prize place all go the moment they leave, so a name can never sit in the standings
// (or take one of the three prizes, or look like a player who is still here) with nobody behind
// it. The "best room" record is not touched - that one lives on their account.
function dropScore(p, name) {
  const n = name || nm(p);
  delete S.sc[n];
  delete S.buildTotals[n];
  delete S.wins[n];
  delete S.curVotes[p];
  try { api.setTargetedPlayerSettingForEveryone(p, "lobbyLeaderboardValues", { score: 0 }, true); } catch (e) {}
  return n;
}
globalThis.onPlayerLeave = function (p) {
  const gone = nm(p);                   // read the name BEFORE the state goes
  saveProfile(p, true);                 // v19: save on the way out
  leaveGame(p);
  dropScore(p, gone);                   // v21: ...and their leaderboard row goes with them
};
// PAINT ONLY: no block is ever placed in the world. Every change is cancelled and
// the code paints the floor pixel of your own canvas instead (brush sized).
// ONE painting click, wherever bloxd reported it from (a block change, a tap, or a
// right-click on nothing at all). Far clicks arrive with no coordinates: the look-ray
// in paintAt finds the pixel you are aiming at.
function paintClick(p, x, y, z, defer) {
  const st = S.players[p];
  if (!st || st.plot < 0) return "";
  const why = paintAt(p, x, y, z, heldName(p), defer);
  if (why === "vote") {
    // VOTING: you are standing in somebody else's room on purpose to judge it. A click must
    // NEVER drag you back to your own canvas (that was the bug: "the trigger is trying to paint
    // in voting time" and you got teleported). Say what is going on and stay exactly where you are.
    hint(p, "Voting now - look around and HOLD a wool to rate this canvas. Painting is closed.");
    return why;
  }
  if (why === "outside") {
    // the classic "painting does not work": you are not standing in your own room
    // (a tour hop, a fall, a fresh join). Put you back instead of swallowing it - but ONLY
    // while the timer is running: outside the build phase nothing moves you.
    let pp = null;
    try { pp = api.getPosition(p); } catch (e) { pp = null; }
    if (S.phase !== "BUILD") return why;                       // never teleport outside BUILD
    if (pp && inRoom(st.plot, Math.floor(pp[0]), Math.floor(pp[2]))) hint(p, "That is outside your canvas - paint your own room");
    else {
      tpHome(p);
      hint(p, "You were outside your own room - sending you back so you can paint");
    }
  } else if (why) hint(p, why);
  return why;
}
// ---------------- THE STROKE (v18b) ----------------
// A left press starts a stroke. From then on the ENGINE paints it, once per tick, at whatever the
// look-ray is pointing at - so holding the mouse and sweeping paints a line even if the client
// never sends a single block break. The mouse-up ends it; DRAG_MAX ends a stroke whose mouse-up was
// lost. Right presses never start one: they are one dab (a colour) or one step (the Sponge).
function strokeStart(p, x, z) {
  const st = S.players[p];
  if (!st) return;
  st.lHeld = 1;
  st.lAt = S.t;
  st.lMoveAt = S.t;
  st.lTick = -1;
  S.strokes = (S.strokes | 0) + 1;
  if (x !== undefined && x !== null) { st.lx = Math.floor(x); st.lz = Math.floor(z); }
  else { st.lx = null; st.lz = null; }
}
function strokeEnd(p) {
  const st = S.players[p];
  if (st) { st.lHeld = 0; st.lx = null; st.lz = null; }
}
// ONE pixel of the stroke: the brush (silently - no hints, no teleports, no cooldowns) or the
// eraser. It refuses the same things paintAt does, it just does not talk about it.
function strokePaint(p, x, z, defer) {
  const st = S.players[p];
  if (!st || st.plot < 0) return 0;
  const want = heldName(p);
  if (!want || want === "Air") return 0;
  if (ALLOW_ITEM[banBase(want)]) return 0;            // a tool is never a paint colour
  if (isBanned(want)) return 0;
  const r = brushRect(st.plot, x, z, brushSize(p));
  paintFill(p, st.plot, r[0], r[1], r[2], r[3], want, defer === true);   // defer: repair the engine's break
  st.lastPaint = want;
  S.strokeN = (S.strokeN | 0) + 1;
  return 1;
}
function strokeErase(p, x, z) {
  const st = S.players[p];
  if (!st || st.plot < 0) return 0;
  const r = brushRect(st.plot, x, z, eraserSize(p));
  const n = eraseRect(p, st.plot, r[0], r[1], r[2], r[3], true);
  if (n) S.strokeN = (S.strokeN | 0) + 1;
  if (n && S.t - (st.esndAt || -99) >= C.ERASE_SND_MS) { st.esndAt = S.t; snd(p, "bass"); }
  return n;
}
// the line from the last painted pixel to this one: at 20 ticks a second a fast sweep would leave a
// dotted line without it
function strokeLine(p, x0, z0, x1, z1) {
  const st = S.players[p];
  if (!st || st.plot < 0) return;
  const erase = toolOf(p) === "erase";
  const put = function (x, z, last) { if (erase) strokeErase(p, x, z); else strokePaint(p, x, z, last); };
  if (x0 === null || x0 === undefined) {
    put(x1, z1, true);
  } else {
    const dx = x1 - x0, dz = z1 - z0;
    const n = Math.max(Math.abs(dx), Math.abs(dz));
    if (n === 0) put(x1, z1, true);
    else {
      // a long jump is filled up to the cap (a fast sweep, never a whole-canvas fill)
      const steps = Math.min(n, C.DRAG_LINE_MAX);
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        put(Math.round(x0 + dx * t), Math.round(z0 + dz * t), false);
      }
      put(x1, z1, true);                                          // the live pixel: re-queued for the break
    }
  }
  st.lx = x1; st.lz = z1;
}
// one engine tick of every live stroke
function dragTick() {
  const ids = api.getPlayerIds();
  let n = 0;
  for (let i = 0; i < ids.length; i++) {
    const p = ids[i], st = S.players[p];
    if (!st) continue;
    const look = !!st.look;                                                    // /paint on: no button needed
    if (!st.lHeld && !look) continue;
    if (!C.DRAG_TICK) continue;
    if (st.plot < 0 || S.phase !== "BUILD") { if (st.lHeld) strokeEnd(p); continue; }   // never drag outside a build
    if (st.lHeld && S.t - (st.lAt || 0) > C.DRAG_MAX) { strokeEnd(p); continue; }       // the mouse-up got lost
    const a = aimPoint(p, undefined, undefined, undefined, true);   // a fresh aim every tick
    if (!a.ok) continue;                                                       // silent: no hint spam
    const fx = Math.floor(a.x), fz = Math.floor(a.z);
    if (!inRoom(st.plot, fx, fz)) continue;
    if (st.lx === fx && st.lz === fz) {                                        // the aim is standing still
      if (st.lHeld && S.t - (st.lMoveAt || st.lAt || 0) > C.DRAG_IDLE) strokeEnd(p);   // a lost mouse-up ends it
      continue;
    }
    st.lMoveAt = S.t;
    if (C.DRAG_LINE) {
      strokeLine(p, st.lx, st.lz, fx, fz);
    } else {
      if (toolOf(p) === "erase") strokeErase(p, fx, fz); else strokePaint(p, fx, fz);
      st.lx = fx; st.lz = fz;
    }
    n++;
  }
  return n;
}
// ---------------- MOUSE (v18 / v18b) ----------------
// The rule: LEFT is the stroke (drag), RIGHT is a normal single action - one dab with a colour, one
// size step with the Sponge, never a stroke. bloxd delivers a button press in up to three ways (a
// block change, a click, an alt action) and, while a button is HELD, keeps delivering them - which
// is why the right button once behaved like a drag. One right press is latched here (C.RIGHT_HOLD
// seconds, released early by the real mouse-up in onPlayerClickUp) and every further right event of
// that press is ignored.
// v18b: a LEFT press no longer needs bloxd to stream anything - it starts a STROKE that the engine
// tick paints itself (see dragTick) until the mouse-up. Breaks are still let through (they keep
// bloxd's own stream alive as a second pair of hands) but nothing depends on them.
function rightHeld(st) { return !!(st && st.rHeld && S.t - (st.rAt || -99) < C.RIGHT_HOLD); }
function rightPress(st, x, z) {
  if (!st) return;
  st.rHeld = 1; st.rAt = S.t;
  st.rPx = (x === undefined || x === null) ? null : Math.floor(x);
  st.rPz = (z === undefined || z === null) ? null : Math.floor(z);
}
// Is this event just the press we already acted on, reported again? bloxd re-sends the block change
// while the right button is HELD, and those repeats must not paint/size-step again.
//   - two events in the SAME tick are two events (bloxd reports one per click): never a repeat
//   - past C.RIGHT_HOLD the latch is stale: a new press
//   - inside the window, the same pixel (or a target-less far click) is the same press
function rightRepeat(st, x, z) {
  if (!st || !st.rHeld) return false;
  const age = S.t - (st.rAt || -99);
  if (age <= 0) return false;
  if (age >= C.RIGHT_HOLD) return false;
  if (x === undefined || x === null) return true;
  return st.rPx === Math.floor(x) && st.rPz === Math.floor(z);
}
function leftPress(p, x, z) {
  const st = S.players[p];
  if (!st) return;
  st.rHeld = 0;                 // a left press also releases the right latch
  strokeStart(p, x, z);         // ...and it starts a stroke the engine will paint
}
function mouseLog(st, kind, x, z) {
  if (!st || !C.MOUSE_LOG) return;
  if (!st.ev) st.ev = [];
  st.ev.push(kind + (x === undefined || x === null ? "" : " @" + Math.floor(x) + "," + Math.floor(z)));
  if (st.ev.length > 8) st.ev.shift();
  st.evAt = S.t;
}
// ---------------- v22: NO TOOL EVER BREAKS A BLOCK ----------------
// Hotbar 6-10 are the tools: 6 bucket (FILL), 7 spade (brush size), 8 Sponge (ERASER), 9 Compass
// (undo), 10 Clock (redo). The drag flow lets bloxd's own break of a canvas pixel through, because
// that is what keeps a held left button streaming; with a tool in hand there was no paint to write
// afterwards, so the break just went through and left a hole - in the floor, in a wall, in the
// slab, or in the ground under the arena. toolCanBreak() is the gate: NO tool may break anything
// (v24 took the Sponge's own exception away too - it wipes the pixel itself, see below).
// C.TOOL_NO_BREAK = false brings the old behaviour back for a world that needs it.
function toolCanBreak(p, x, y, z) {
  if (!C.TOOL_NO_BREAK) return true;                       // the switch is off: the old behaviour
  const tool = toolOf(p);
  if (!tool) return true;                                  // a colour in hand: the normal drag flow
  if (tool === "undo" || tool === "redo") return false;    // the Compass / the Clock: clicks only
  if (tool === "fill" || tool === "spade") return false;   // the bucket fills, the spade is a dial
  // v24: the Sponge is a tool as well, and it WIPES the pixel itself (see onPlayerChangeBlock), so
  // it does not need the engine's break either. No tool may break anything, anywhere.
  return false;
}
// ...and the reason, said once every C.TOOL_BREAK_MSG seconds so a held button cannot spam it
function toolBreakSay(p, tool) {
  const st = pl(p);
  if (S.t - (st.tbAt || -99) < C.TOOL_BREAK_MSG) return false;
  st.tbAt = S.t;
  const what = tool === "fill" ? "The bucket FILLS the enclosed spot - aim at it and click"
             : tool === "spade" ? "The spade is the brush-size dial - RIGHT click it"
             : tool === "erase" ? "The Sponge only erases your own canvas"
             : "The Compass undoes and the Clock redoes - click with them";
  say(p, "\u26D4 " + what + " - nothing in slots 6-10 breaks a block.", "yellow");
  return true;
}
globalThis.onPlayerChangeBlock = function (p, x, y, z, fromBlock, toBlock) {
  const st = S.players[p];
  const tool = toolOf(p);
  if (st && (tool === "undo" || tool === "redo")) {
    if (!toolCooldown(p)) return "preventChange";
    if (tool === "undo") undoEdit(p); else redoEdit(p);
    return "preventChange";
  }
  // v22: a BREAK made with a tool is refused here, whatever it is aimed at (see toolCanBreak).
  // A tool placing something was already refused below; this is the half that was missing.
  // v24: the Sponge is the ONE exception - it is handled in its own branch below, which wipes the
  // pixel ITSELF and refuses the break afterwards. Letting the engine's break through is exactly
  // what let the eraser punch holes, so no tool gets it any more.
  if (st && tool !== "erase" && (toBlock === "Air" || toBlock === undefined || toBlock === null) && !toolCanBreak(p, x, y, z)) {
    mouseLog(st, "tool-no-break", x, z);
    toolBreakSay(p, tool);
    return "preventChange";
  }
  if (!st || st.plot < 0) return "preventChange";
  if (tool === "erase") {
    // v17: the two buttons do different things with the Sponge.
    //   LEFT  (a break)  = wipe + DRAG (the held mouse keeps streaming: the break is let through
    //                      and the pixel is wiped again on the next tick)
    //   RIGHT (a place)  = the next eraser SIZE, exactly like a right click on the spade
    // A right click can arrive as EITHER a place or a click/alt event, in any order: whichever
    // lands first steps the size, and the twin event is swallowed - but only when it is the SAME
    // pixel, so the guard can never eat a real left click somewhere else on the canvas.
    const brk = (toBlock === "Air" || toBlock === undefined || toBlock === null);
    mouseLog(st, brk ? "L-erase" : "R-erase", x, z);
    // RIGHT = the next eraser SIZE, one step per press (the latch swallows the repeats)
    if (!brk) {
      if (rightRepeat(st, x, z)) return "preventChange";
      rightPress(st, x, z);
      eraserCycle(p, x, z);
      return "preventChange";
    }
    // A break that is really part of the right press we just handled (same pixel, latch still on):
    // that is the twin event, never a wipe.
    if (C.RIGHT_TWIN && rightHeld(st) && st.rPx !== null && st.rPx === Math.floor(x) && st.rPz === Math.floor(z)) return "preventChange";
    // v24: LEFT = the wipe stroke - and the break is NEVER let through. The Sponge used to be the
    // one tool allowed to break, because letting creative's break through is what keeps a held
    // button streaming. That is also exactly how the eraser could break blocks: the break is
    // applied BEFORE the wipe, so on a pixel that is already clean there was nothing for the wipe
    // to put back - and anywhere off your own canvas (a wall, the slab, the ground below) the
    // break simply punched a hole. Now the eraser wipes the pixel ITSELF and refuses the break:
    // no hole is ever possible, and the stroke is still driven every tick by dragTick() while the
    // button is held.
    leftPress(p, x, z);
    if (x !== undefined && x !== null && y === F && st.plot >= 0 &&
        inRoom(st.plot, Math.floor(x), Math.floor(z))) {
      eraseAt(p, x, y, z);
      return "preventChange";
    }
    if (!toolCooldown(p)) return "preventChange";
    eraseAt(p, x, y, z);
    return "preventChange";
  }
  // DRAG: bloxd only keeps sending block changes while the mouse is held if its own
  // break is allowed through. On your own canvas it is: the break lands, the paint is
  // written again on the next tick. Everywhere else (walls, the slab, another room,
  // a full inventory slot) the change is still refused - nothing is ever placed.
  // Only a break of the CANVAS PLANE itself (y = F, inside your own room) is let
  // through: walls, glass, the slab and another room are still untouchable, and the
  // floor pixel that was broken is written again on the next tick.
  const isBreak = (toBlock === "Air" || toBlock === undefined || toBlock === null);
  const onCanvas = x !== undefined && x !== null && y === F && st.plot >= 0 && inRoom(st.plot, Math.floor(x), Math.floor(z));
  mouseLog(st, isBreak ? "L-paint" : "R-paint", x, z);
  // LEFT BUTTON (a break of the canvas plane): THE DRAG. The break is let through so bloxd keeps
  // streaming while the mouse is held, and the pixel is painted again on the next tick.
  // v22: the drag flow is only let through for a REAL paint colour. A break made with an empty
  // hand, a banned item or one of the locked tools (refused above) used to punch a hole in the
  // canvas with nothing to put it back.
  const heldNow = heldName(p);
  const dragOK = isBreak && C.DRAG_FLOW && onCanvas && heldNow && heldNow !== "Air" && !isBanned(heldNow);
  if (dragOK) {
    leftPress(p, x, z);
    paintClick(p, x, y, z, true);
    // v18 item 5: ALWAYS let the break through. v17 returned "preventChange" whenever the paint had
    // something to say, and that refusal stopped bloxd's held-mouse stream dead - one pixel per
    // click, which is exactly the "left click is not a drag" the owner kept seeing.
    return undefined;
  }
  // RIGHT BUTTON with a colour in hand (bloxd sends the block it wanted to place): ONE dab on the
  // pixel you are aiming at - a normal click, never a stroke. The press latch means a held right
  // button paints one pixel, and DAB_MS (0 = off) can add a minimum gap between two dabs.
  if (!isBreak) {
    if (rightRepeat(st, x, z)) return "preventChange";
    const gap = st.dabAt === undefined ? 99 : S.t - st.dabAt;
    rightPress(st, x, z);
    if (C.DAB_MS > 0 && gap < C.DAB_MS) return "preventChange";
    st.dabAt = S.t;
    paintClick(p, x, y, z, false);
    return "preventChange";
  }
  paintClick(p, x, y, z, false);          // (a click that is not on your canvas still gets the usual answer)
  return "preventChange";
};
// a tap: the tools act here, and a plain tap paints too (a single click does not
// always reach the change callback)
globalThis.onPlayerClick = function (p, wasAlt, x, y, z, blockName) {
  const tool = toolOf(p), st = S.players[p];
  if (tool) {
    if (tool === "fill") { fillAt(p, x, y, z); return undefined; }   // the bucket has no cooldown of its own
    // a RIGHT click on the Sponge steps the eraser size - ONCE per press (v18 latch)
    if (tool === "erase" && wasAlt) {
      if (!rightRepeat(st, x, z)) { rightPress(st, x, z); eraserCycle(p, x, z); }
      return undefined;
    }
    if (!wasAlt) leftPress(p, x, z);
    if (!toolCooldown(p)) return undefined;
    if (tool === "undo") { undoEdit(p); return undefined; }
    if (tool === "redo") { redoEdit(p); return undefined; }
    if (tool === "erase") {
      const a = aimPoint(p, x, y, z);
      if (a.ok) eraseAt(p, a.x, a.y, a.z);
      else hint(p, a.why);
    }
    return undefined;
  }
  // v18: with a colour in hand a LEFT click starts a stroke (the drag itself lives in
  // onPlayerChangeBlock) and a RIGHT click is ONE dab per press - the latch, not a timer.
  if (wasAlt) {
    if (!rightRepeat(st, x, z)) { rightPress(st, x, z); paintClick(p, x, y, z); }
    return undefined;
  }
  leftPress(p, x, z);
  paintClick(p, x, y, z);
  return undefined;
};
// v18: bloxd reports the mouse-up (and the touch-end) here. That is what re-arms the right button,
// so "one press = one action" keeps working for somebody who clicks very fast.
globalThis.onPlayerClickUp = function (p, wasAlt, x, y, z, blockName) {
  const st = S.players[p];
  if (!st) return undefined;
  st.rHeld = 0;                                          // any release releases the right latch
  if (wasAlt) return undefined;
  if (st.lHeld) {
    const age = S.t - (st.lAt || 0);
    // a release in the SAME instant as the press is the up-half of one click event: it still ends
    // the stroke, but it must not wipe what the press just painted (that is the "one pixel" trap)
    mouseLog(st, "L-up" + (age < 0.05 ? "(tap)" : ""), x, z);
    strokeEnd(p);
  } else if (x !== undefined && x !== null) {
    // a client that only reports the mouse-up (no press at all): the release still paints its pixel
    mouseLog(st, "L-up-only", x, z);
    paintClick(p, x, y, z);
  }
  return undefined;
};
// ---------------- BAN CALLBACKS ----------------
globalThis.onPlayerAttemptCraft = function (p, itemName) {
  if (isBanned(itemName)) { strike(p, itemName); return "preventCraft"; }   // deliberate: a strike
  return undefined;
};
// picked up off the floor: gone before it is even in your inventory, with the line
globalThis.onPlayerPickedUpItem = function (p, itemName) {
  if (!isBanned(itemName)) return undefined;
  if (C.BAN_KEEP) banNote(p, itemName);
  else banTake(p, itemName);
  return undefined;
};
// THE INSTANT ONE: the moment your inventory changes (creative pick, chest, craft, a give from
// anywhere) the whole inventory is read once and anything banned is taken out again
globalThis.onInventoryUpdated = function (p) {
  if (C.BAN_KEEP) return undefined;
  banScanNow(p);
  return undefined;
};
// moving items around the inventory (drag, swap, chest) is the same event by another name
// (v16) ...and the five tool slots (6-10) are LOCKED: any of these movements that touches one of
// them is refused. Slots 1-5 and everything below the hotbar still move freely.
globalThis.onPlayerMoveInvenItem = function (p, fromIdx, toStartIdx, toEndIdx) {
  if (slotLocked(fromIdx) || slotLocked(toStartIdx) || slotLocked(toEndIdx)) { lockSay(p); return "preventChange"; }
  if (!C.BAN_KEEP) banScanNow(p);
  return undefined;
};
globalThis.onPlayerSwapInvenSlots = function (p, i, j) {
  if (slotLocked(i) || slotLocked(j)) { lockSay(p); return "preventChange"; }
  if (!C.BAN_KEEP) banScanNow(p);
  return undefined;
};
globalThis.onPlayerMoveItemIntoIdxs = function (p, start, end, moveIdx) {
  if (slotLocked(start) || slotLocked(end) || slotLocked(moveIdx)) { lockSay(p); return "preventChange"; }
  if (!C.BAN_KEEP) banScanNow(p);
  return undefined;
};
globalThis.onPlayerMoveInvenItemWithAmt = function (p, i, j, amt) {
  if (slotLocked(i) || slotLocked(j)) { lockSay(p); return "preventChange"; }
  if (!C.BAN_KEEP) banScanNow(p);
  return undefined;
};
// crafts that slipped through the refusal
globalThis.onPlayerCraft = function (p, itemName) {
  if (isBanned(itemName)) { if (!C.BAN_KEEP) banTake(p, itemName); else banNote(p, itemName); }
  return undefined;
};
globalThis.onPlayerDropItem = function (p, x, y, z, itemName, itemAmount, fromIdx) {
  if (slotLocked(fromIdx)) { lockSay(p); return "preventDrop"; }        // v16: tools never drop
  return isBanned(itemName) ? "preventDrop" : undefined;
};
globalThis.onPlayerMoveItemOutOfInventory = function (p, itemName, itemAmount, fromIdx) {
  if (slotLocked(fromIdx)) { lockSay(p); return "preventChange"; }      // v16: ...nor leave
  return isBanned(itemName) ? "preventChange" : undefined;
};
globalThis.onItemDropCreated = function (itemEId, itemName) {
  if (isBanned(itemName)) { try { api.deleteItemDrop(itemEId); } catch (e) {} }
  return undefined;
};
globalThis.onPlayerStartChargingItem = function (p, itemName) {
  const n = (itemName && isBanned(itemName)) ? itemName : banHeld(p);
  if (!n) return undefined;
  if (C.BAN_KEEP) banSay(p, n); else confiscate(p, n);
  return undefined;
};
globalThis.onPlayerFinishChargingItem = function (p, used, itemName) {
  const n = (itemName && isBanned(itemName)) ? itemName : banHeld(p);
  if (!n) return undefined;
  if (used) strike(p, n);
  if (C.BAN_KEEP) banSay(p, n); else confiscate(p, n);
  return undefined;
};
// a thrown fireball / paintball / bomb: kill the projectile if we can, take the item, mop fast
globalThis.onPlayerUsedThrowable = function (p, throwableName, thrownEntityId) {
  const n = throwableName || heldName(p);
  if (n && isBanned(n)) {
    try { api.despawnMob(thrownEntityId); } catch (e) {}
    if (!C.BAN_KEEP) confiscate(p, n); else banSay(p, n);
    strike(p, n);
  }
  SG.boostUntil = S.t + 12;
  return undefined;
};
globalThis.onPlayerThrowableHitTerrain = function (p, throwableName, thrownEntityId) {
  SG.boostUntil = S.t + 12;
  return undefined;
};
// ---------------- NO MOBS AT ALL: karts, cars, hoverboards, mounts, pets, spawn orbs -------
globalThis.onPlayerAttemptSpawnMob = function (p, mobType) {
  hint(p, "\u26D4 " + (mobType ? (mobType + "s") : "Vehicles") + " are off in this arena");
  return "preventSpawn";
};
globalThis.onWorldAttemptSpawnMob = function () { return "preventSpawn"; };
globalThis.onPlayerSpawnMob = function (p, mobId) { try { api.despawnMob(mobId); } catch (e) {} return undefined; };
// ---------------- PvP OFF ----------------
globalThis.onPlayerDamagingOtherPlayer = function (attackingPlayer, damagedPlayer, damageDealt, withItem) {
  if (attackingPlayer) hint(attackingPlayer, "\u26D4 No fighting - this is a painting game");
  return "preventDamage";
};
globalThis.onPlayerDamagingMob = function () { return "preventDamage"; };
globalThis.onMobDamagingPlayer = function () { return "preventDamage"; };
globalThis.onAttemptKillPlayer = function () { return "preventDeath"; };
globalThis.onPlayerAttack = function (p) { hint(p, "\u26D4 No fighting - this is a painting game"); return undefined; };
globalThis.onPlayerAttemptAltAction = function (p, x, y, z, block, targetEId) {
  const tool = toolOf(p), st = S.players[p];
  // RIGHT click with the spade: cycle the brush size (and the spade with it). Never dig, never act.
  if (tool === "spade") { spadeCycle(p); return "preventAction"; }
  // RIGHT click with the bucket: same as a left click - fill the enclosed region
  if (tool === "fill") { fillAt(p, x, y, z); return "preventAction"; }
  if (tool === "erase" && st && st.plot >= 0) {
    // a RIGHT click with the Sponge is not an erase - it steps the eraser size, ONCE per press
    if (!rightRepeat(st, x, z)) { rightPress(st, x, z); eraserCycle(p, x, z); }
    return "preventAction";
  }
  if (tool) return "preventAction";
  // an explosive in hand: never let it fire (thrown bombs and rockets are the one thing
  // that could put a hole in the shell)
  const h = heldName(p);
  if (isBanned(h)) {
    hint(p, banMsg(h));
    return "preventAction";
  }
  // bloxd gives no coordinates when the right-click hit nothing at all - which is
  // exactly the far click: aim with the look-ray and paint there.
  if (x === undefined || x === null) {
    // the far click: one dab per right press (the latch), aimed with the look-ray
    if (!rightRepeat(st, undefined, undefined)) { rightPress(st, undefined, undefined); paintClick(p, undefined, undefined, undefined); }
  }
  return undefined;
};
// v17: the on-screen ACTION button (touchscreenActionButton). One press = the right-click action
// for whatever is in your hand.
globalThis.onTouchscreenActionButton = function (p, touchDown) {
  if (!touchDown) return undefined;                    // act on the press, not the release
  const tool = toolOf(p);
  if (tool === "spade") { spadeCycle(p); return undefined; }
  if (tool === "erase") { eraserCycle(p); return undefined; }
  if (tool === "undo") { undoEdit(p); return undefined; }
  if (tool === "redo") { redoEdit(p); return undefined; }
  if (tool === "fill") { hint(p, "Tap the canvas to fill the enclosed spot with " + (pl(p).lastPaint || C.DEF_PAINT)); return undefined; }
  paintClick(p);                                       // a colour in hand: one dab where you aim
  return undefined;
};
globalThis.onRespawnRequest = function (p) {
  lookDown(p);                                       // a respawn is a spawn: face the canvas
  const st = S.players[p];
  const i = (st && st.plot >= 0) ? st.plot : Math.max(0, freePlot());
  if (C.SPAWN_FALL) { try { api.preventFallDamageNextGrounding(p); } catch (e) {} }
  return spawnPoint(i);                              // v16: same spot as a normal spawn
};
// ---------------- STATUS + TEST TOOLS ----------------
function buildStatusLine() {
  let s = "BUILD: " + B.phase;
  if (B.phase === "clean") s += " " + Math.floor(100 * B.cleanDone / Math.max(1, B.cleanTotal)) + "% (" + B.cleanPend.length + " cols pending)";
  else if (B.phase === "build") s += " " + Math.floor(100 * B.placed / Math.max(1, B.total)) + "% (" + B.pending + " ops pending chunks)";
  else if (B.phase === "verify") s += " " + Math.floor(100 * B.vseen / Math.max(1, B.blk ? B.blk.length : 1)) + "%";

  else if (B.phase === "fail") s += " (reason: " + B.failWhy + ")";
  return s;
}
function sendStatus(p) {
  say(p, buildStatusLine(), B.phase === "done" ? "lime" : (B.phase === "fail" ? "red" : "aqua"));
  say(p, "plan " + fmtN(B.n) + " blocks | placed " + fmtN(B.placed) + "/" + fmtN(B.total) + " | pass " + B.pass +
    " | miss " + (B.nMis || 0) + " | unloaded " + B.dirtyN + " | singles " + (B.singles ? "on" : "off"), "gray");
  say(p, "paint range " + C.RANGE + " blocks (look-ray) | brush " + brushSize(p) + "x" + brushSize(p) + " | eraser " + eraserSize(p) + "x" + eraserSize(p), "gray");
  say(p, "speed: " + B.calls + " calls/tick | chunk fast path: " + (B.noChunkApi ? "no (fallback)" : "yes") +
    " | cleanup cache " + Object.keys(B.cleanOK).length + " cols | dirty " + Object.keys(B.dirty).length, "gray");
  say(p, "game: " + S.phase + (S.phase === "BUILD" ? " round " + S.round : "") +
    " | theme " + (S.theme || "-") + " | " + mmss(secsLeft()) + " left | players " + S.order.length + "/" + C.MAX_PLAYERS +
    " | repaint queue " + (S.rq.length - S.rqi), "gray");
}
function roomAt(pos) {
  if (!pos) return -1;
  const c = Math.floor((pos[0] - C.ORIGIN[0]) / pitch()), r = Math.floor((pos[2] - C.ORIGIN[2]) / pitch());
  if (c < 0 || c >= C.PER_ROW || r < 0 || r >= rowsN()) return -1;
  return r * C.PER_ROW + c;
}
function targetRoom(p) {
  if (S.players[p] && S.players[p].plot >= 0) return S.players[p].plot;
  let pos = null;
  try { pos = api.getPosition(p); } catch (e) {}
  return roomAt(pos);
}
function fillRoomFloor(i, mat) {
  const o = plotOrigin(i);
  qRect([o[0], F, o[2]], [o[0] + C.PLOT - 1, F, o[2] + C.PLOT - 1], mat);
}
function artRoom(i) {
  const o = plotOrigin(i);
  fillRoomFloor(i, FLOOR_BLOCK);
  for (let k = 0; k < 10; k++) { // coloured floor stripes
    const x = o[0] + k * 5;
    qRect([x, F, o[2]], [x, F, o[2] + C.PLOT - 1], PAL[k % PAL.length]);
  }
  for (let k = 0; k < 12; k++) { // rainbow wall
    const x = o[0] + 1 + k * 4;
    qRect([x, F + 1, o[2] + 4], [x + 2, F + 8, o[2] + 4], PAL[(k + 2) % PAL.length]);
  }
  qRect([o[0] + 23, F + 1, o[2] + 25], [o[0] + 26, F + 4, o[2] + 28], "Gray Wool"); // little pedestal
}
function testHelp(p) {
  say(p, "==== TEST TOOLS ====", "gold");
  say(p, "/test skip - jump to the next phase | /test round - end the round now", "yellow");
  say(p, "/test theme WORD - set the theme | /test aura - preview the top-3 burst", "yellow");
  say(p, "/test reset - repaint every room now", "yellow");
  say(p, "/test tp N - teleport to room 1-16", "yellow");
  say(p, "/test fill [Block] - fill your room floor (default Red Wool)", "yellow");
  say(p, "/test art - draw a quick test pattern in your room", "yellow");
  say(p, "/test hotbar - hand out the 10-block build palette again", "yellow");
  say(p, "/test vkit - voting wools", "yellow");
  say(p, "/test canvas - repaint the 16 canvases (the FAST one, seconds)", "yellow");
  say(p, "/test rebuild - build + verify the canvases (no clean sweep)", "yellow");
  say(p, "/test rebuildall - clean + build + verify EVERY block (slow)", "yellow");
  say(p, "/test clean - sweep leftovers above the floor (the slow one)", "yellow");
  say(p, "/test verify - re-read the canvases | /test verifyall - every block", "yellow");
  say(p, "/test speed N - calls per tick (default 24) | /test slow - half speed", "yellow");
  say(p, "/test tour - hop around to load far chunks | /test stop - cancel a build", "yellow");
  say(p, "/test sidebar - force the sidebar to redraw now", "yellow");
  say(p, "/test brush N | /test eraser N - painting size (same as the Brush shop page)", "yellow");
  say(p, "/test bucket - which colour the bucket is loaded with right now", "yellow");
  say(p, "/test tutorial - replay the 3 opening prompts", "yellow");
  say(p, "/test range [blocks] - how far a click can paint (default " + C.RANGE + " = the whole room)", "yellow");
  say(p, "/test drag - switch the drag mode on/off | /test ready - start the game right now", "yellow");
  say(p, "/test items - take every banned item out of your inventory right now (and strip the recipes)", "yellow");
  say(p, "/test keep - switch the ban between ON SIGHT (item removed + message) and KEEP (item stays, use refused)", "yellow");
  say(p, "/test strikes - clear your strike count (bans: 3 = sent home, " + C.BAN_STRIKES + " = kicked)", "yellow");
  say(p, "/test lock - engine-level shell lock on/off | /test guard - the shell heal scan on/off", "yellow");
  say(p, "/test status - build + game status dump", "yellow");
  say(p, "/test save - write every player's saved data now | /test savedata - the storage report", "yellow");
  say(p, "/test wipesave [player] - erase a player's saved data (yours if no name is given)", "yellow");
  say(p, "/test resetpoints - wipe the scoreboard now (it resets on its own every game)", "yellow");
}
function handleTest(p, sp) {
  const sub = (sp[1] || "help").toLowerCase();
  if (sub === "help") { testHelp(p); return true; }
  if (sub === "start" || sub === "skip") {
    S.endAt = S.t;
    say(p, "Skipped: " + S.phase, "aqua");
    return true;
  }
  if (sub === "round") { startResults(); say(p, "Round ended by /test", "aqua"); return true; }
  if (sub === "resetpoints" || sub === "points") {
    resetPoints("test");
    say(p, "Scoreboard wiped - everybody is on 0 points (mode: " + C.RESET_POINTS + ")", "aqua");
    return true;
  }
  if (sub === "reset") { resetAllRooms(); say(p, "Repainting all " + C.PLOTS + " rooms", "aqua"); return true; }
  if (sub === "aura") { auraBurst(p); say(p, auraBurst(p) ? "Aura burst!" : "Aura API not available here", "aqua"); return true; }
  if (sub === "theme") {
    const w = sp.slice(2).join(" ").trim();
    if (!w) { say(p, "Theme is: " + S.theme, "aqua"); return true; }
    S.theme = w;
    flyAll("Theme: " + w, "#FFD83D");
    tell('THEME CHANGED TO "' + w.toUpperCase() + '"', "gold");
    syncAll();
    return true;
  }
  if (sub === "tp" || sub === "room") {
    const a = (sp[2] || "").toLowerCase();
    const n = parseInt(a, 10);
    if (isNaN(n) || n < 1 || n > C.PLOTS) { say(p, "Usage: /test tp 1-" + C.PLOTS + " (or 'lobby')", "red"); return true; }
    const c = plotCenter(n - 1);
    tp(p, c[0], c[1], c[2]);
    S.free[p] = S.t + 10; // brief free-roam so the build-phase pull-back doesn't undo it
    say(p, "To room " + n + " (plot " + (n - 1) + ")", "aqua");
    return true;
  }
  if (sub === "fill") {
    const i = targetRoom(p);
    if (i < 0) { say(p, "Stand in a room (or be in a game)", "red"); return true; }
    const mat = sp.slice(2).join(" ") || "Red Wool";
    fillRoomFloor(i, mat);
    say(p, "Filling room " + (i + 1) + " floor with " + mat, "aqua");
    return true;
  }
  if (sub === "art") {
    const i = targetRoom(p);
    if (i < 0) { say(p, "Stand in a room", "red"); return true; }
    artRoom(i);
    say(p, "Test pattern drawn in room " + (i + 1) + " - perfect for a voting test", "aqua");
    return true;
  }
  if (sub === "votes" || sub === "voting") {
    S.phase = "VOTE";
    startVoting();
    say(p, "Jumped straight into voting", "aqua");
    return true;
  }
  if (sub === "kit" || sub === "hotbar") { giveBuildKit(p); say(p, "Hotbar: 1-5 wools, 6 bucket (fill), 7 spade (brush size), 8 eraser, 9 undo, 10 redo", "aqua"); return true; }
  if (sub === "vkit") { giveVoteKit(p); say(p, "Vote wools given", "aqua"); return true; }
  // the canvases only: instant, safe even mid-game
  if (sub === "canvas" || sub === "repaint" || sub === "rooms") { startArenaBuild(p, { canvas: true }); return true; }
  if (sub === "rebuild" || sub === "build") { startArenaBuild(p, { clean: false, build: true, verify: true, full: true, force: true, scope: "canvas" }); return true; }
  if (sub === "rebuildall" || sub === "force") { startArenaBuild(p, { clean: true, build: true, verify: true, full: true, force: true, scope: "arena" }); return true; }
  if (sub === "clean") { startArenaBuild(p, { clean: true, build: true, verify: true, full: true, force: true, scope: "arena" }); return true; }
  if (sub === "verify" || sub === "repair") { startArenaBuild(p, { clean: false, build: false, verify: true, force: true, scope: "canvas" }); return true; }
  if (sub === "verifyall") { startArenaBuild(p, { clean: false, build: false, verify: true, force: true, scope: "arena" }); return true; }
  if (sub === "stop") { B.on = false; B.phase = "idle"; B.oN = 0; B.oi = 0; B.colState = null; say(p, "Build cancelled (/test rebuild to restart)", "yellow"); return true; }
  if (sub === "speed") {
    const n = parseInt(sp[2], 10);
    if (isNaN(n) || n < 1 || n > 400) { say(p, "Usage: /test speed 24 (1-400 calls per tick)", "red"); return true; }
    B.calls = n; B.bbudget = n * 250; C.OPS_PER_TICK = n; C.BLOCKS_PER_TICK = n * 250;
    say(p, "Build speed: " + n + " calls/tick (~" + fmtN(n * 250) + " blocks/tick)", "aqua");
    return true;
  }
  if (sub === "slow") {
    B.calls = Math.max(3, Math.floor(B.calls / 2)); B.bbudget = Math.max(400, Math.floor(B.bbudget / 2));
    say(p, "Build speed halved: " + B.calls + " calls/tick", "aqua");
    return true;
  }
  if (sub === "tour") {
    B.tourUntil = S.t + 45;
    say(p, "Hopping around the arena for 45s to load far chunks", "aqua");
    return true;
  }
  if (sub === "sidebar") { cardAll(); say(p, "Sidebar redrawn (" + sidebarLines(p).length + " lines)", "lime"); return true; }
  if (sub === "tutorial") { tutStart(p, true); say(p, "Tutorial restarted - " + TUT.length + " quick notes, " + C.TUT_FIRST + "s to the first", "lime"); return true; }
  if (sub === "bucket") {
    const st3 = pl(p);
    say(p, "Bucket: " + (ALLOW_ITEM[BUCKET] ? "whitelisted - never confiscated" : "NOT whitelisted") +
      " | last colour = " + (st3.lastPaint || C.DEF_PAINT) +
      " | " + (bucketAt(p) >= 0 ? "in hotbar slot " + (bucketAt(p) + 1) : "not in your hotbar - the kit puts it in slot " + (SLOT_FILL + 1)) +
      " | aim at a pixel and click to fill its enclosed region", "lime");
    return true;
  }
  if (sub === "brush" || sub === "eraser") {
    const n = parseInt(sp[2], 10);
    if (!(n >= 1 && n <= C.BRUSH_MAX)) { say(p, "Usage: /test " + sub + " 1-" + C.BRUSH_MAX, "red"); return true; }
    const st2 = pl(p);
    if (sub === "brush") st2.brush = n; else st2.esize = n;
    markSave(p);                                             // v19: sizes come back next time
    syncPaintingShop(p);
    say(p, (sub === "brush" ? "Brush" : "Eraser") + " size: " + n + "x" + n, "lime");
    return true;
  }
  if (sub === "lock") {
    C.SHELL_LOCK = !C.SHELL_LOCK;
    ok = true;
    const ids = api.getPlayerIds();
    for (let i = 0; i < ids.length; i++) {
      const st2 = S.players[ids[i]];
      if (st2) st2.lockAt = -999;
      if (C.SHELL_LOCK) shellLock(ids[i]);
    }
    say(p, "Shell lock: " + (C.SHELL_LOCK ? "ON - nobody can change a block above the floor or in the slab" : "OFF - the callback still refuses everything, but the engine-level lock is gone"), "lime");
    return true;
  }
  if (sub === "guard") {
    C.SHELL_GUARD = !C.SHELL_GUARD;
    say(p, "Shell guard: " + (C.SHELL_GUARD ? "ON - the outer shell and roof are re-read in the background and healed" : "OFF") + " (lap " + SG.lap + ", " + SG.fixed + " block(s) healed so far)", "lime");
    return true;
  }
  if (sub === "keep") {
    C.BAN_KEEP = !C.BAN_KEEP;
    if (!C.BAN_KEEP) { S.craftI = {}; S.swI = {}; banScanNow(p); }
    say(p, C.BAN_KEEP
      ? "Ban mode: KEEP - banned items may sit in your inventory, they just cannot be used here"
      : "Ban mode: ON SIGHT - a banned item is taken out of the inventory the moment it appears", "lime");
    return true;
  }
  if (sub === "items") {
    if (!C.BAN_KEEP) {
      // REMOVE ON SIGHT: read the inventory out loud, take everything banned, say so
      const bad = [];
      for (let i = 0; i < C.BAN_SLOTS; i++) {
        let it = null;
        try { it = api.getItemSlot(p, i); } catch (e) { it = null; }
        const nn = it && (typeof it === "string" ? it : it.name);
        if (nn && nn !== "Air" && isBanned(nn)) { bad.push(nn); banTake(p, nn, i); }
      }
      if (!S.craftI) S.craftI = {};
      S.craftI[p] = 0;
      const laps = Math.ceil(BAN_SWEEP.length / C.BAN_CRAFT_PER_TICK);
      for (let k = 0; k <= laps; k++) banCraft(p);
      S.craftI[p] = -1;
      S.swI = S.swI || {}; S.swI[p] = 0;
      for (let k = 0; k <= Math.ceil(BAN_SWEEP.length / C.BAN_SWEEP_PER_TICK); k++) banSweep(p);
      stripBanned(p);
      say(p, bad.length
        ? ("Taken out of your inventory: " + bad.slice(0, 8).join(", ") + (bad.length > 8 ? " (+" + (bad.length - 8) + " more)" : "") + " - banned items are removed the moment they appear")
        : ("Nothing banned in your inventory - all " + BAN_N + " banned names are taken out the moment they appear, and every recipe is gone"), "lime");
      return true;
    }
    {
      // the items stay: this just tells you which of them are dead here, and re-strips the recipes
      const bad = [];
      for (let i = 0; i < C.BAN_SLOTS; i++) {
        let it = null;
        try { it = api.getItemSlot(p, i); } catch (e) { it = null; }
        const nn = it && (typeof it === "string" ? it : it.name);
        if (nn && nn !== "Air" && isBanned(nn)) { bad.push(nn); banNote(p, nn); }
      }
      if (!S.craftI) S.craftI = {};
      S.craftI[p] = 0;
      const laps = Math.ceil(BAN_SWEEP.length / C.BAN_CRAFT_PER_TICK);
      for (let k = 0; k <= laps; k++) banCraft(p);
      S.craftI[p] = -1;
      say(p, bad.length
        ? ("You are carrying " + bad.length + " banned item(s): " + bad.slice(0, 8).join(", ") + " - they stay in your inventory, they just cannot be used here")
        : ("Nothing banned in your inventory - all " + BAN_N + " banned names are blocked from use, and nothing gets taken away"), "lime");
      return true;
    }
    if (!S.craftI) S.craftI = {};
    S.craftI[p] = 0;
    const claps = Math.ceil(BAN_SWEEP.length / C.BAN_CRAFT_PER_TICK);
    for (let k = 0; k <= claps; k++) banCraft(p);        // every recipe, right now
    S.craftI[p] = -1;
    if (!S.swI) S.swI = {};
    S.swI[p] = 0;
    const slaps = Math.ceil(BAN_SWEEP.length / C.BAN_SWEEP_PER_TICK);
    for (let k = 0; k <= slaps; k++) banSweep(p);        // and a full inventory lap
    stripBanned(p);
    say(p, "Every banned item is stripped again (" + BAN_N + " names: weapons, explosives, karts, potions, saplings...)", "lime");
    return true;
  }
  if (sub === "strikes") {
    S.strik[p] = 0; S.strikAt[p] = -999;
    say(p, "Strikes cleared for you. Kick threshold: " + C.BAN_STRIKES + " (BAN_KICK " + (C.BAN_KICK ? "on" : "off") + ")", "lime");
    return true;
  }
  if (sub === "ready") {
    if (!S.ready) {
      S.bootPending = false;
      if (B.on) finishBuild(false, "manual");
      S.ready = true;
      beginRound();
    }
    say(p, "Game ready \u2713 (theme " + S.theme + ")", "lime");
    return true;
  }
  if (sub === "drag") {
    C.DRAG_FLOW = !C.DRAG_FLOW;
    say(p, "Drag mode: " + (C.DRAG_FLOW ? "ON - a held mouse keeps painting (the change is let through on your own canvas)" : "OFF - every block change is refused, clicking still paints"), "lime");
    return true;
  }
  if (sub === "range") {
    const n = parseInt(sp[2], 10);
    if (n >= 8) { C.RANGE = Math.min(2048, n); say(p, "Paint range: " + C.RANGE + " blocks", "lime"); return true; }
    if (!isNaN(n)) { say(p, "Usage: /test range 8-2048", "red"); return true; }
    const ids = api.getPlayerIds();
    for (let k = 0; k < ids.length; k++) { const st2 = pl(ids[k]); st2.ray = null; }
    say(p, "Paint range: " + C.RANGE + " blocks (the whole room) - the look-ray is what paints far away", "aqua");
    return true;
  }
  if (sub === "coins") {
    const n = parseInt(sp[2], 10);
    if (!(n >= 0)) { say(p, "Usage: /test coins <amount> - you have " + coinsOf(p) + " coins", "yellow"); return true; }
    addCoins(p, n, "admin /test coins", false);
    say(p, "\uD83E\uDE99 " + n + " coins added - balance " + coinsOf(p), "lime");
    return true;
  }
  if (sub === "cos") {
    // v17: this is the in-game "why is nothing showing" tool. It fires a burst at YOU right now and
    // prints exactly what the particle + name-colour calls did.
    const c = cosOf(p);
    S.cosForce = 1;                       // v21: the tester always sees the burst they fired
    say(p, "\uD83E\uDDF2/api: playParticleEffect " + (typeof api.playParticleEffect === "function" ? "present" : "MISSING") +
           " \u00B7 setTargetedPlayerSettingForEveryone " + (typeof api.setTargetedPlayerSettingForEveryone === "function" ? "present" : "MISSING"), "gray");
    say(p, "Your cosmetics: trail=" + (c.trail || "none") + " aura=" + (c.aura || "none") +
           "  \u00B7  you own: " + (Object.keys(S.owns[nm(p)] || {}).join(", ") || "nothing yet"), "aqua");
    say(p, "Emitted trail bursts so far: " + (S.trailN | 0) + (S.trailPreset ? " (via the presetId fallback)" : ""), "gray");
    if (S.cosErr && S.cosErr.length) say(p, "\u26A0 COSMETIC ERRORS: " + S.cosErr.join("  |  "), "red");
    else say(p, "\u2714 no cosmetic call has thrown", "lime");
    say(p, "Particles: texture in use = " + (S.trailTex || "none yet") + " \u00B7 aura bursts = " + (S.auraN | 0) +
           (S.trailBad ? " \u00B7 refused textures: " + Object.keys(S.trailBad).join(", ") : ""), "gray");
    say(p, "Aura light: " + (C.AURA_LIGHT ? "ON - a " + (c.aura ? (AURA_HEX[c.aura] || "") + " glow" : "grey (no aura equipped)") +
           " light, range " + C.AURA_LIGHT_RANGE + ", cone " + C.AURA_LIGHT_CONE + "\u00B0" : "off (C.AURA_LIGHT)") +
           " \u00B7 set for this player: " + ((S.players[p] && S.players[p].lightSig) || "-"), "gray");
    let q = null;
    try { q = api.getPosition(p); } catch (e) {}
    if (c.trail && q) {
      const n2 = trailBurst(p, q, c.trail);
      say(p, n2 ? "\u2728 fired one " + trailName(c.trail) + " burst right at you - if you cannot see it, tell me (and send the line above)" : "\u26A0 the burst was refused - see the error line above", n2 ? "lime" : "red");
    } else say(p, "Equip a trail in the shop, then run /test cos again to fire a burst at yourself", "yellow");
    if (c.aura && q) {
      const na = cosAuraBurst(p, q, c.aura);
      say(p, na ? "\u2600 fired one " + cosName(c.aura) + " burst at you (bigger and rising - that is the aura)"
                : "\u26A0 the aura burst was refused - see the error line above", na ? "lime" : "red");
    } else if (!c.aura) say(p, "Equip an aura to see the light + burst (Cosmetics category in the shop)", "yellow");
    // ...and re-apply the aura so a name colour shows up straight away
    applyCos(p, true);
    say(p, "Aura re-applied (name colour + leaderboard colour + body glow)", "gray");
    S.cosForce = 0;
    return true;
  }
  if (sub === "aim" || sub === "stroke") {
    // v18c: the "why is my drag not working" tool. It answers the two questions that matter:
    // does the client tell us where it is aiming, and is a stroke alive right now?
    const st5 = pl(p);
    let tpRaw = "n/a";
    try { tpRaw = JSON.stringify(api.getPlayerTargetInfo(p)); } catch (e) { tpRaw = "THREW: " + ((e && e.message) || e); }
    // the two aim sources, asked one at a time so the answer cannot be ambiguous
    const tp2 = targetPixel(p);
    const ray2 = tp2 ? null : rayLook(p, true);
    say(p, "\uD83C\uDFAF aim sources - crosshair: " + String(tpRaw).slice(0, 110), "aqua");
    if (tp2) say(p, "   -> YOUR CROSSHAIR works: it points at " + tp2.x + "," + tp2.y + "," + tp2.z + "  (the drag follows this)", "lime");
    else if (ray2 && ray2.ok) say(p, "   -> crosshair gave nothing usable; the CAMERA RAY works: " + ray2.x + "," + ray2.y + "," + ray2.z, "lime");
    else say(p, "   -> NEITHER WORKS: " + ((ray2 && ray2.why) || "the aim API returned nothing") + " \u00B7 ray error: " + (S.rayErr || "none"), "red");
    say(p, "   stroke: " + (st5.lHeld ? "PAINTING" : "not active") + " \u00B7 look-paint: " + (st5.look ? "ON" : "off") +
           " \u00B7 strokes so far: " + (S.strokes | 0) + " \u00B7 pixels painted by strokes: " + (S.strokeN | 0), "gray");
    say(p, "   LEFT click and HOLD = drag \u00B7 RIGHT click = one dab / one eraser step \u00B7 /paint on = paint by looking", "gray");
    return true;
  }
  if (sub === "mouse") {
    const st3 = pl(p);
    say(p, "\uD83D\uDDB1 mouse: RIGHT = " + (rightHeld(st3) ? "HELD (pressed " + (Math.round((S.t - (st3.rAt || 0)) * 100) / 100) + "s ago, latch " + C.RIGHT_HOLD + "s)" : "up") +
           " \u00B7 LEFT = " + (st3.lHeld ? "down" : "up"), "aqua");
    say(p, "Last events: " + ((st3.ev && st3.ev.length) ? st3.ev.join("  \u2192  ") : "none yet") +
           " \u00B7 LEFT = drag (paint + eraser) \u00B7 RIGHT = one dab / one eraser step", "gray");
    say(p, "Stroke: " + (st3.lHeld ? "PAINTING (engine-driven, started " + (Math.round((S.t - (st3.lAt || 0)) * 10) / 10) + "s ago)" : "not active") +
           (st3.lHeld && st3.lx !== null && st3.lx !== undefined ? " \u00B7 last pixel " + st3.lx + "," + st3.lz : "") +
           " \u00B7 engine drag " + (C.DRAG_TICK ? "ON" : "off") + " \u00B7 line fill " + (C.DRAG_LINE ? "ON (max " + C.DRAG_LINE_MAX + ")" : "off"), "aqua");
    st3.ev = [];
    return true;
  }
  if (sub === "wipe" || sub === "clearcanvas") {
    const had = cleanCanvas(p, "wiped");
    say(p, had ? "Canvas wiped: " + had + " painted pixel(s) back to the clean floor (undo history cleared too)"
               : "Your canvas was already clean", "aqua");
    return true;
  }
  if (sub === "chatrank") { C.CHAT_RANK = !C.CHAT_RANK; say(p, "Chat rank prefix: " + (C.CHAT_RANK ? "ON - your messages are broadcast as " + (rankTag(p) || "[Admin]") + " " + nm(p) + ": ..." : "OFF - bloxd's normal chat"), "lime"); return true; }
  if (sub === "save") {
    const n3 = saveAll(true);
    say(p, "\uD83D\uDCBE Saved " + n3 + " player profile(s)" + (SAVE_OK ? " to bloxd's database" : " in memory (this world has no database API)"), "lime");
    return true;
  }
  if (sub === "savedata") {
    const pr = profileOf(p);
    say(p, "\uD83D\uDCBE database API: " + (SAVE_OK ? "YES" : "NO (memory only)") + "   \u00b7   key " + C.SAVE_KEY +
      "   \u00b7   profiles held: " + Object.keys(PROF).length, "aqua");
    if (pr) say(p, JSON.stringify(pr).slice(0, 400), "gray");
    return true;
  }
  if (sub === "wipesave") {
    const who = sp.slice(2).join(" ").trim();
    const q = who ? (findPlayer(who) || p) : p;
    if (who && findPlayer(who) !== q && q === p) say(p, "Nobody online called \"" + who + "\" - wiping YOUR save instead. Online: " + (onlineNames().join(", ") || "(nobody)"), "yellow");
    wipeSave(q);
    say(p, "Wiped the saved data for " + nm(q) + " - they start fresh next time they join", "lime");
    return true;
  }
  if (sub === "status") { sendStatus(p); return true; }
  say(p, "Unknown test command - /test help", "red");
  return true;
}
// ---------------- BASE COMMANDS ----------------
function handleCmd(p, raw) {
  if (!raw) return false;
  let cmd = String(raw).trim();
  if (cmd[0] === "/" || cmd[0] === "!" || cmd[0] === ".") cmd = cmd.slice(1);
  const sp = cmd.split(" "), c = sp[0].toLowerCase();
  // ---- ADMIN ONLY: the map / build / test tools. Everybody else just paints. ----
  if (ADMIN_CMDS[c] && !isAdmin(p)) {
    say(p, "\u26D4 /" + c + " is an admin tool ([Owner] " + C.OWNER + " only) - the arena runs itself. Everything you need is on the hotbar (1-10) and in the shop (B).", "red");
    return true;
  }
  if (c === "tutorial" || c === "howto") {
    tutStart(p, true);
    say(p, "Tutorial restarted - " + TUT.length + " quick notes, one every " + C.TUT_GAP + "s (the first in " + C.TUT_FIRST + "s)", "lime");
    return true;
  }
  if (c === "coins" || c === "balance" || c === "wallet" || c === "money" || c === "pay" ||
      c === "givecoins" || c === "give" || c === "gc") {
    // ---- giving coins (admin) ----
    const verb = String(sp[1] || "").toLowerCase();
    const giving = c === "pay" || c === "givecoins" || c === "give" || c === "gc" ||
                   verb === "give" || verb === "add" || verb === "gift";
    if (giving) {
      if (!isAdmin(p)) {
        say(p, "\u26D4 /coins give is an admin tool ([Owner] " + C.OWNER + " only).", "red");
        return true;
      }
      // the amount is whichever token is a number, the name is the other one - either order works
      const args = (c === "pay" || c === "givecoins" || c === "give" || c === "gc") ? sp.slice(1) : sp.slice(2);
      let amt = C.PRICE, who = null;
      for (let i = 0; i < args.length; i++) {
        const t = String(args[i] || "").trim();
        if (!t) continue;
        if (/^\d+$/.test(t)) { amt = parseInt(t, 10); continue; }
        if (!who) who = t;
      }
      if (!who) {
        say(p, "\uD83E\uDE99 HOW TO GIVE COINS:  /give <player> <amount>", "gold");
        say(p, "e.g.  /give " + (onlineNames()[0] || "doodle") + " 100   \u00B7   /give all 100   \u00B7   /give me 100   \u00B7   /pay <player> 100", "yellow");
        say(p, "Online right now: " + (onlineNames().length ? onlineNames().join(", ") : "(nobody else)"), "gray");
        say(p, "(Same as /coins give <player> <amount> - the amount and the name work in either order.)", "gray");
        return true;
      }
      const wl = normName(who);
      if (wl === "me" || wl === "self" || wl === "myself" || findPlayer(who) === p) {
        addCoins(p, amt, "handed to yourself", false);
        return true;
      }
      if (wl === "all" || wl === "everyone" || wl === "everybody" || who === "*") {
        const ids = api.getPlayerIds();
        for (let i = 0; i < ids.length; i++) addCoins(ids[i], amt, "", true);
        tell("\uD83E\uDE99 everyone just got " + amt + " coins (" + (rankTag(p) || "[Admin]") + " " + nm(p) + ")", "gold");
        say(p, "Gave all " + ids.length + " player(s) " + amt + " coins", "lime");
        return true;
      }
      const target = findPlayer(who);
      if (target) {
        addCoins(target, amt, "/coins give by " + (rankTag(p) || "[Admin]") + " " + nm(p), false);
        syncPurseShop(target, true);
        say(p, "\uD83E\uDE99 Gave " + nm(target) + " " + amt + " coins - they now have " + coinsOf(target), "lime");
        return true;
      }
      // nobody online by that name: still credit it (the balance is kept per name) but say so, and
      // say who IS here, because a typo is the usual reason
      const v = coinsByName(who, amt);
      say(p, "Nobody online is called \"" + who + "\" - I credited that NAME " + amt + " coins anyway (balance for that name: " + v + ").", "yellow");
      say(p, "Online right now: " + (onlineNames().length ? onlineNames().join(", ") : "(nobody)"), "gray");
      return true;
    }
    // ---- the balance ----
    say(p, "\uD83E\uDE99 " + (rankTag(p) ? rankTag(p) + " " + nm(p) : nm(p)) + " - you have " + coinsOf(p) + " coins.", "gold");
    if (isAdmin(p)) say(p, "\uD83C\uDF81 Give coins: /give <player> <amount>  (also: all, me, /pay)", "lime");
    say(p, "+" + C.COIN_LOBBY + " every " + (C.COIN_PERIOD / 60) + " minutes in the lobby \u00B7 +" + C.COIN_1ST + "/+" + C.COIN_2ND + "/+" + C.COIN_3RD + " for 1st/2nd/3rd place (" + C.PRIZE_MIN + "+ players in the round) \u00B7 floors, walls, trails and auras cost " + C.PRICE + " each (Shop, B).", "yellow");
    if (isAdmin(p)) say(p, "Admin: /coins give <player> <amount> \u00B7 /coins give all 100 \u00B7 /pay <player> 100", "gray");
    return true;
  }
  if (c === "savedata" || c === "data") {
    const pr = profileOf(p), n2 = nm(p);
    say(p, "\uD83D\uDCBE SAVED DATA: " + (SAVE_OK ? "on bloxd's database - it survives a rejoin AND a world restart"
                                                 : "in this lobby's memory - it survives a rejoin"), "aqua");
    if (!pr) { say(p, "No saved profile for you yet", "yellow"); return true; }
    say(p, "\uD83E\uDE99 " + coinsOf(p) + " coins   \u00b7   best room " + (S.best[n2] || 0).toFixed(1) + " pts", "gold");
    say(p, "\uD83D\uDD8C brush " + brushSize(p) + "x" + brushSize(p) + "   \u00b7   \uD83E\uDDFD eraser " + eraserSize(p) + "x" + eraserSize(p), "gray");
    say(p, "\uD83C\uDFA8 floor " + styleName("floor", pr.floor) + "   \u00b7   wall " + styleName("wall", pr.wall) +
      "   \u00b7   trail " + (pr.trail ? cosName(pr.trail) : "none") + "   \u00b7   aura " + (pr.aura ? cosName(pr.aura) : "none"), "lime");
    const own = Object.keys(pr.owns || {});
    say(p, "\uD83D\uDED2 bought: " + (own.length ? own.map(cosName).join(", ") : "nothing yet"), "gray");
    if (isAdmin(p)) say(p, "Admin: /test save (write everybody now)   \u00b7   /test wipesave <player> (erase a save)", "gray");
    return true;
  }
  if (c === "cos" || c === "cosmetics") {
    // v21: hide YOUR OWN trail / aura particles from your own screen. Nobody else's view
    // changes - they still see the cosmetics on you - and you keep the name colour and light.
    const st5 = pl(p), a = String(sp[1] || "").toLowerCase();
    if (a === "on") { st5.noCos = 0; say(p, "\u2728 Your own trail / aura particles are back on your screen", "lime"); }
    else if (a === "off") { st5.noCos = 1; say(p, "\uD83D\uDEAB Your own trail / aura particles are hidden from YOUR screen - everybody else still sees them", "aqua"); }
    else say(p, "Your own cosmetics are " + (st5.noCos ? "HIDDEN from your own screen" : "shown on your own screen") +
      " - /cos off hides them (you keep the name colour, the tag and the light)", "yellow");
    return true;
  }
  if (c === "tint" || c === "screen" || c === "wash") {
    // v23: the screen wash. /tint = the state, /tint off | on, /tint #hex = your own colour,
    // /tint default = back to the arena's colours.
    const st6 = pl(p), a3 = String(sp[1] || "").toLowerCase();
    const say2 = function (t) { say(p, t, "aqua"); };
    if (a3 === "off") { st6.noTint = 1; applyTint(p, true); say2("Screen tint OFF - /tint on brings it back"); }
    else if (a3 === "on") { st6.noTint = 0; applyTint(p, true); say2("Screen tint ON: " + tintHex(p) + " at " + Math.round(C.TINT_A * 100) + "%"); }
    else if (a3 === "default" || a3 === "reset" || a3 === "arena") {
      st6.tintHex = ""; st6.hotHex = ""; st6.noTint = 0; st6.noHot = 0; applyTint(p, true);
      say2("Screen tint and hotbar back to the arena's own colour (" + tintHex(p) + ")");
    } else if (/^#?[0-9a-f]{6}$/.test(a3)) {
      st6.tintHex = (a3.charAt(0) === "#" ? a3 : "#" + a3).toLowerCase();
      st6.noTint = 0; applyTint(p, true);
      say(p, "Screen tint: " + st6.tintHex + " - yours from now on, hotbar too (/tint default puts the arena's back)", "lime");
    } else {
      const state = st6.noTint ? "off" : (st6.tintHex ? st6.tintHex + " (your colour)" : tintHex(p) + " (the arena's)");
      say(p, "Screen tint: " + state + " at " + Math.round(C.TINT_A * 100) + "%" +
             " - hotbar " + (st6.noHot || !C.HOTBAR ? "off" : hotHex(p)) +
             (C.TINT ? "" : " (this world has the wash switched off)") +
             " - /tint off | /tint on | /tint #22d3ee | /tint default", "yellow");
      if (S.tintBad) say(p, "This world does not support cameraTint, so the wash cannot be drawn here.", "gray");
      if (S.hotBad) say(p, "This world does not support inventoryColourOverride, so the hotbar cannot be coloured here.", "gray");
    }
    return true;
  }
  if (c === "hotbar" || c === "inv" || c === "inventory" || c === "slots") {
    // v25: the hotbar background ITSELF, through inventoryColourOverride (the new option bedwars
    // uses to colour a hotbar by team). /hotbar = the state, /hotbar off | on, /hotbar #hex = your
    // own colour, /hotbar default = back to the arena's.
    const st7 = pl(p), a4 = String(sp[1] || "").toLowerCase();
    const say3 = function (t) { say(p, t, "aqua"); };
    if (a4 === "off") { st7.noHot = 1; applyTint(p, true); say3("Coloured hotbar OFF - /hotbar on brings it back"); }
    else if (a4 === "on") { st7.noHot = 0; applyTint(p, true); say3("Coloured hotbar ON: " + hotHex(p)); }
    else if (a4 === "default" || a4 === "reset" || a4 === "arena") {
      st7.hotHex = ""; st7.noHot = 0; applyTint(p, true);
      say3("Hotbar back to the arena's own colour (" + hotHex(p) + ")");
    } else if (/^#?[0-9a-f]{6}$/.test(a4)) {
      st7.hotHex = (a4.charAt(0) === "#" ? a4 : "#" + a4).toLowerCase();
      st7.noHot = 0; applyTint(p, true);
      say(p, "Coloured hotbar: " + st7.hotHex + " - yours from now on (/hotbar default puts the arena's back)", "lime");
    } else {
      const state = st7.noHot ? "off" : (st7.hotHex ? st7.hotHex + " (your colour)" : hotHex(p) + " (the arena's)");
      say(p, "Coloured hotbar: " + state + (C.HOTBAR ? "" : " (this world has it switched off)") +
             " - /hotbar off | /hotbar on | /hotbar #22d3ee | /hotbar default", "yellow");
      if (S.hotBad) say(p, "This world does not support inventoryColourOverride, so only the screen wash can be coloured here.", "gray");
    }
    return true;
  }
  if (c === "test") { return handleTest(p, sp); }
  if (c === "join" || c === "start") { say(p, "You are already in the game - everybody plays! Your room is the one you spawned in.", "yellow"); return true; }
  if (c === "leave" || c === "spectate") { leaveGame(p); say(p, "You left your room - /room comes back", "gray"); return true; }
  if (c === "room" || c === "base") { enterGame(p); say(p, "This is your room", "aqua"); return true; }
  if (c === "touch" || c === "button") {
    // v17: the on-screen ACTION button is on for everybody (a phone needs it, a PC player can hide
    // it). /touch off hides it for YOU, /touch on brings it back, /touch with nothing says the state.
    const st3 = pl(p), on = String(sp[1] || "").toLowerCase();
    if (on === "on") { st3.noTouch = 0; say(p, "The on-screen ACTION button is back", "lime"); }
    else if (on === "off") { st3.noTouch = 1; say(p, "The on-screen ACTION button is hidden for you - /touch on brings it back", "aqua"); }
    else say(p, "ACTION button: " + (st3.noTouch ? "hidden" : "shown") + (C.TOUCH_BUTTON ? " (\"" + C.TOUCH_BUTTON + "\", it does what a right click does)" : " (this world has it switched off)"), "yellow");
    markSave(p);                                             // v19: the preference is saved too
    applyClientOptions(p);
    return true;
  }
  if (c === "ground" || c === "land") { hoverEnd(p); say(p, "Gravity back - walk to your canvas, or /room to hover over it again", "aqua"); return true; }
  if (c === "paint") {
    // v18c: PAINT WHILE YOU LOOK - no button at all. For a client whose drag never reaches the
    // world this is the guaranteed way to paint a line: /paint on, sweep your view over the canvas,
    // /paint off (or the end of the round) stops it.
    const st4 = pl(p), a = String(sp[1] || "").toLowerCase();
    if (!C.PAINT_LOOK) { say(p, "Look-painting is switched off in this world", "yellow"); return true; }
    if (a === "on") { st4.look = 1; st4.lx = null; st4.lz = null; say(p, "\uD83D\uDC41 PAINT-ON-LOOK: ON - just move your view over the canvas and it paints as you look. /paint off stops it.", "lime"); }
    else if (a === "off") { st4.look = 0; say(p, "PAINT-ON-LOOK: OFF - back to holding the left button", "aqua"); }
    else say(p, "Paint-on-look is " + (st4.look ? "ON" : "OFF") + " - /paint on paints wherever you look (no clicking), /paint off stops it. " +
      "Left click still drags normally.", "yellow");
    return true;
  }
  if (c === "v" || c === "vote" || c === "rate") { vote(p, parseInt(sp[1], 10)); return true; }
  if (c === "undo" || c === "redo") { giveBuildKit(p); say(p, "Undo and Redo are the Compass (slot 9) and Gold Clock (slot 10) - click with them", "aqua"); return true; }
  if (c === "tools") { giveBuildKit(p); say(p, "Hotbar back: 1-5 wools, 6 bucket, 7 spade, 8 eraser, 9 undo, 10 redo", "aqua"); return true; }
  if (c === "clear") { clearRoom(p); return true; }
  if (c === "lb" || c === "leaderboard" || c === "scores" || c === "score") { leaderboard(p); return true; }
  if (c === "theme" || c === "word") { say(p, themeLine(), "lime"); themeHeading(p, false); return true; }
  if (c === "skip") { S.endAt = S.t; say(p, "Skipped: " + S.phase, "aqua"); return true; }
  if (c === "arena" || c === "rebuild") { startArenaBuild(p, { clean: false, build: true, verify: true, full: true, force: true, scope: "canvas" }); return true; }
  if (c === "reset") { canvasJob(p, false); return true; }
  if (c === "status") { sendStatus(p); return true; }
  if (c === "hotbar" || c === "palette" || c === "blocks") { giveBuildKit(p); say(p, "Hotbar: 1-5 wools, 6 bucket (fill), 7 spade (brush size), 8 eraser, 9 undo, 10 redo", "aqua"); return true; }
  if (c === "brush" || c === "size" || c === "eraser" || c === "esize") {
    const st2 = pl(p), n = parseInt(sp[1], 10);
    const isB = (c === "brush" || c === "size");
    if (!(n >= 1 && n <= C.BRUSH_MAX)) {
      say(p, (isB ? "Brush" : "Eraser") + " is " + (isB ? brushSize(p) : eraserSize(p)) + "x" + (isB ? brushSize(p) : eraserSize(p)) + "  \u00b7  /" + (isB ? "brush" : "eraser") + " 1-" + C.BRUSH_MAX + "  \u00b7  quick picks " + BRUSH_SIZES.join(" / ") + " (or Shop -> Brush)", "aqua");
      return true;
    }
    if (isB) st2.brush = n; else st2.esize = n;
    markSave(p);                                             // v19: sizes come back next time
    syncPaintingShop(p);
    say(p, (isB ? "Brush" : "Eraser") + " size: " + n + "x" + n + (isB ? " (" + (n * n) + " pixels a click)" : ""), "lime");
    return true;
  }
  if (c === "shop" || c === "store") { openShop(p); return true; }
  if (c === "help") { helpCmd(p); return true; }
  return false;
}
function helpCmd(p) {
  say(p, "========= PAINT A CANVAS - HOW TO PLAY =========", "gold");
  say(p, "You spawn on your own 50x50 floor canvas - PAINT the THEME on it.", "yellow");
  say(p, "LEFT click and HOLD = DRAG a stroke (brush and eraser) · RIGHT click = ONE dab / one eraser size step.", "aqua")
  say(p, "Nothing is ever PLACED in the world - the walls are the frame, the floor is the canvas.", "gray");
  say(p, "1-5 colours (hold ANY block for its colour) · 6 BUCKET fills · 7 SPADE = brush size · 8 SPONGE erases · 9 COMPASS undo · 10 CLOCK redo", "aqua");
  say(p, "Slots 6-10 are locked in place · the Compass takes back paint AND eraser strokes · the Sponge size is set in the shop (never swaps your items)", "gray");
  say(p, "Shop (B): your COIN COUNT · Brush + Eraser size (1/2/3/5/7) · Back to my room · Clear my canvas · Floors · Walls", "aqua");
  say(p, "The sidebar (top right) shows the theme, the timer, your points and the rankings.", "gray");
  say(p, "Your coins, floors, walls, trails and auras are SAVED on your account - /savedata lists what is stored.", "gray");
  say(p, "When the 7-minute timer ends you are taken to each canvas: HOLD a wool to rate it", "yellow");
  say(p, "LEGENDARY 5 · EPIC 4 · GOOD 3 · OK 2 · POOP 1  (no vote = 2.5, like the real game)", "yellow");
  say(p, "Range is unlimited - aim at your floor and click, however far the pixel is.", "yellow");
  say(p, "Commands: /lb /theme /room /v 1-5 /clear /shop /coins /savedata /ground /paint on|off /cos off /tint off|#hex /hotbar off|#hex", "gray");
  if (isAdmin(p)) say(p, "Admin: /test help (aim, mouse, canvas, rebuild, coins, kit) | /status | /arena | /reset | /clean | /verify | /skip", "gray");
  if (isAdmin(p)) {
    say(p, "\uD83C\uDF81 ADMIN - GIVE COINS: /give <player> <amount>  (also: /give all 100, /give me 100, /pay <player> 100)", "lime");
    say(p, "Admin also: /test help (canvas, rebuild, verify, coins, kit), /arena, /reset, /clean, /verify", "lime");
  }
}
globalThis.playerCommand = function (p, cmd) {
  if (handleCmd(p, cmd)) return true;
  return undefined;
};
globalThis.onPlayerChat = function (p, m) {
  const txt = String(m == null ? "" : m);
  if (txt.trim() && (txt.trim()[0] === "!" || txt.trim()[0] === ".")) { handleCmd(p, m); return false; }
  // THE RANK IN CHAT: bloxd writes the speaker's own name in front of a chat line and world code
  // cannot change that prefix, so for the owner/admins we take the line over and broadcast it with
  // the rank ourselves. Everybody else keeps bloxd's normal chat.
  if (C.CHAT_RANK && txt.trim() && isAdmin(p)) {
    const tag = rankTag(p) || "[Admin]";
    try {
      api.broadcastMessage(tag + " " + nm(p) + ": " + txt, { color: isOwner(p) ? C.OWNER_COLOUR : "aqua" });
      return false;
    } catch (e) { return undefined; }
  }
  return undefined;
};
initShop();
// (block-name checking removed: api.getMetaInfo reports every name as unknown
// in-game, so it only produced false warnings. All names here were checked
// against the real bloxd item list offline.)
// ---------------- BUTTONS FOR CODE BLOCKS ----------------
globalThis.DC = {
  home: function (p) { enterGame(p); return true; },   // v16: enterGame IS the spawn view
  reset: function () { return resetAllRooms(); },
  leaderboard: function (p) { return leaderboard(p, true); },
  standings: standings,
  aura: function (p) { return auraBurst(p); },
  setTheme: function (t) { S.theme = String(t); S.themeShown = S.round; flyAll("Theme: " + S.theme, "#FFD83D"); syncAll(); },
  phase: function () { return { phase: S.phase, ready: S.ready, round: S.round, theme: S.theme, left: secsLeft(), voteIdx: S.voteIdx, voteCount: S.voteList.length, voteOwner: S.voteList[S.voteIdx] ? nm(S.voteList[S.voteIdx]) : "", votes: Object.keys(S.curVotes).length, players: S.order.length, scores: standings() }; },
  editCells: function () { let n = 0; for (const k in S.edits) n += Object.keys(S.edits[k]).length; return n; },
  brush: function (p, n) { const st2 = pl(p), v = Math.min(C.BRUSH_MAX, Math.max(1, n | 0 || 1)); st2.brush = v; syncPaintingShop(p); return v; },
  eraser: function (p, n) { const st2 = pl(p), v = Math.min(C.BRUSH_MAX, Math.max(1, n | 0 || 1)); st2.esize = v; syncPaintingShop(p); return v; },
  sizes: function () { return { presets: BRUSH_SIZES.slice(), max: C.BRUSH_MAX }; },
  locked: function () { return { on: !!C.LOCK_TOOLS, from: SLOT_FILL, to: SLOT_REDO, check: [slotLocked(-1), slotLocked(0), slotLocked(4), slotLocked(5), slotLocked(8), slotLocked(9), slotLocked(10), slotLocked(null)] }; },
  prizeGate: function () { return { min: C.PRIZE_MIN | 0, peak: S.roundPeak | 0, paying: prizesAllowed() }; },
  touch: function (p) { return { label: C.TOUCH_BUTTON, screen: (function () { try { return api.getClientOption(p, "touchscreenActionButton"); } catch (e) { return "n/a"; } })() }; },
  spawnView: function () { return { cam: !!C.SPAWN_CAM, dir: (C.SPAWN_DIR || [0, -1, 0]).slice(), h: C.SPAWN_H | 0, half: Math.round(C.WALL_H / 2), floor: F, hover: !!C.HOVER, hoverSecs: C.HOVER_SECS, creative: !!C.CREATIVE, fly: C.FLY_SPEED }; },
  hover: function (p) { const st = S.players[p]; return st ? { on: !!st.hover, at: st.hoverAt | 0, x: st.hovX, z: st.hovZ } : null; },
  eraserCycle: eraserCycle,
  gravity: function (p) { try { return api.getClientOption(p, "gravityMultiplier"); } catch (e) { return "n/a"; } },
  hoverOff: function (p) { return hoverEnd(p); },
  mouse: function (p) { const st = S.players[p]; return st ? { right: rightHeld(st), rAt: st.rAt | 0, left: !!st.lHeld, ev: (st.ev || []).slice() } : null; },
  drag: function (p) { const st = S.players[p]; return st ? { held: !!st.lHeld, age: Math.round((S.t - (st.lAt || 0)) * 100) / 100, x: (st.lx === undefined ? null : st.lx), z: (st.lz === undefined ? null : st.lz), tick: !!C.DRAG_TICK, line: !!C.DRAG_LINE } : null; },
  dragOn: function (p, x, z) { if (!S.players[p]) return false; strokeStart(p, x, z); return true; },
  dragOff: function (p) { strokeEnd(p); return true; },
  stroke: function (p, x0, z0, x1, z1) { strokeLine(p, x0, z0, x1, z1); return true; },
  ver: function () { return VER; },
  // ---- v19: saved player data ----
  save: function (p) { return saveProfile(p, true); },
  saveAll: function () { return saveAll(true); },
  profile: function (p) { const pr = profileOf(p); return pr ? JSON.parse(JSON.stringify(pr)) : null; },
  wipeSave: function (p) { return wipeSave(p); },
  saveInfo: function () { return { ok: SAVE_OK, key: C.SAVE_KEY, stored: Object.keys(PROF).length, ver: SAVE_VER }; },
  seen: function (p) { const st = S.players[p]; return st ? (st.seen ? 1 : 0) : -1; },
  clean: function (p) { return cleanCanvas(p, "wiped"); },
  // ---- v20: the points reset ----
  resetPoints: function () { return { mode: C.RESET_POINTS, due: pointsResetDue(), round: S.round, scores: standings() }; },
  wipePoints: function () { resetPoints("test"); return standings(); },
  aim: function (p) { const a = aimPoint(p, undefined, undefined, undefined, true); return { ok: !!a.ok, x: a.x, y: a.y, z: a.z, src: a.src || "", fam: S.aimSrc || "", dist: a.dist === undefined ? null : a.dist, hit: a.hit === undefined ? null : a.hit, why: a.why || "", raw: (S.aimRaw || null), rayErr: S.rayErr || "" }; },
  lookOn: function (p) { const st = S.players[p]; if (!st) return false; st.look = 1; st.lx = null; st.lz = null; return true; },
  lookOff: function (p) { const st = S.players[p]; if (!st) return false; st.look = 0; return true; },
  strokeN: function () { return { strokes: S.strokes | 0, pixels: S.strokeN | 0 }; },
  mouseOff: function (p) { const st = S.players[p]; if (st) { st.rHeld = 0; st.lHeld = 0; st.ev = []; } return true; },
  wipe: function (p) { return cleanCanvas(p, "wiped"); },
  lightSig: function (p) { const st = S.players[p]; return st ? (st.lightSig || "") : ""; },
  tagLine: function (p) { const st = S.players[p]; const c = cosOf(p); const rank = rankTag(p); const aname = c.aura ? cosName(c.aura) : ""; return ((rank ? rank + " " : "") + ((aname || rank || (C.RANK_STYLE && isOwner(p))) ? "\u2605 " : "") + aname).trim(); },
  // ---- v23: the screen wash ----
  // read: DC.tint(p)   set: DC.tint(p, "#22d3ee") | DC.tint(p, true) = the arena's | false = off
  tint: function (p, hex) {
    const st = pl(p);
    if (hex === undefined) return { on: !st.noTint, hex: tintHex(p), a: C.TINT_A, sig: st.tintSig || "", bad: !!S.tintBad,
                                    hot: !st.noHot && !!C.HOTBAR, hotHex: hotHex(p), hotBad: !!S.hotBad, hotMode: C.HOTBAR_MODE };
    if (hex === false || hex === "off") st.noTint = 1;
    else if (hex === true || hex === "default") { st.noTint = 0; st.tintHex = ""; }
    else { st.tintHex = String(hex); st.noTint = 0; }
    applyTint(p, true);
    return { on: !st.noTint, hex: tintHex(p), a: C.TINT_A };
  },
  walls: function () { return WALL_STYLES.map(function (w) { return w[1]; }); },
  cfg: function (o) {                      // read (no argument) or set a few live knobs
    if (!o) return C;
    for (const k in o) {
      const key = String(k).replace(/([A-Z])/g, "_$1").toUpperCase();
      if (C[key] !== undefined) C[key] = o[k];
    }
    return C;
  },
  // the offline harness uses this to prove the boot/build watchdog works: put the
  // game back into a state that can NEVER finish on its own
  stuck: function (mode) {
    S.ready = false;
    if (mode === "boot") { S.bootPending = true; S.bootAt = S.t + 1e9; S.bootTicks = S.ticks; }
    else { B.on = true; B.phase = "wait"; B.waitUntil = S.t + 1e9; B.startT = S.t + 1e9; B.startTicks = S.ticks; }
    return S.ready;
  },
  range: function () { return C.RANGE; },
  // harness switches for the two background safety nets
  guard: function (on) { C.SHELL_GUARD = !!on; return C.SHELL_GUARD; },
  lock: function (on) { C.SHELL_LOCK = !!on; return C.SHELL_LOCK; },
  ban: function (name) { return isBanned(name); },
  // the colour the BUCKET would fill with right now (the last one this player painted with)
  fillColour: function (p) { return pl(p).lastPaint || C.DEF_PAINT; },
  fillInfo: function () { return { fills: S.fillN | 0, cells: S.fillLast | 0, max: C.FILL_MAX, runs: C.FILL_RUNS }; },
  // the ban mode: true = the item stays in the inventory and only its USE is refused (default),
  // false = hard mode, the item is stripped out again
  keep: function (on) {
    C.BAN_KEEP = !!on;
    if (!C.BAN_KEEP) {
      S.craftI = {}; S.swI = {};
      const ids = api.getPlayerIds();
      for (let i = 0; i < ids.length; i++) banScanNow(ids[i]);
    }
    return C.BAN_KEEP;
  },
  guardInfo: function () {
    const g = sgGeom();
    return { total: g.cols * C.WALL_H + g.flat * 2, wallCells: g.cols, i: SG.i, lap: SG.lap, fixed: SG.fixed, perTick: C.GUARD_READS };
  },
  eye: function () { return C.EYE_H; },
  vote: vote,
  skip: function () { S.endAt = S.t; },
  arena: function (p) { startArenaBuild(p, { clean: true, build: true, verify: true, full: true, force: true, scope: "arena" }); },
  canvases: function (p) { return canvasJob(p, true); },
  verify: function (scope) { startArenaBuild(null, { clean: false, build: false, verify: true, force: true, scope: scope === "arena" ? "arena" : "canvas" }); },
  arenaExists: arenaExists,
  // the arena's shape, straight from the code: the harness uses this instead of hard-coded
  // numbers, so the SAME test suite runs against the 2-layer and the 1-layer build
  geom: function () {
    const b = bounds(), p = pitch();
    return { gap: C.GAP, plot: C.PLOT, height: C.WALL_H, floor: F, pitch: p, bounds: b.slice(), zLobby: zLobby(),
             rows: rowsN(), slots: C.PLOTS, perRow: C.PER_ROW,
             slab: (b[2] - b[0] + 1) * (b[3] - b[1] + 1), windows: C.WIN_ROWS.slice(),
             roof: C.ROOF ? ROOF_BLOCK : "", under: C.UNDER_LAYER ? C.UNDER_BLOCK : "" };
  },
  guardCells: function () {
    const c = sgCells(), pairs = [];
    for (let i = 0; i < Math.min(8, c.length / 2); i++) pairs.push([c[i * 2], c[i * 2 + 1]]);
    return { n: c.length / 2, pairs: pairs };
  },
  arenaProbes: function () { return arenaProbes(); },
  status: function (p) { sendStatus(p); },
  test: function (p, args) { handleTest(p, ("test " + (args || "")).trim().split(" ")); },
  shop: function (p) { return openShop(p); },
  style: function (p, kind, blockName) { return setStyle(p, kind, blockName); },
  styleOf: function (p) { return styleOf(p); },
  styleRaw: function (p, kind, mat) {                  // an old save, straight into S.style
    const st2 = styleOf(p);
    if (kind === "floor") st2.floor = mat; else st2.wall = mat;
    delete st2.chk;                                    // force the v16 re-check
    return true;
  },
  brushSize: function (p) { return brushSize(p); },
  eraserSize: function (p) { return eraserSize(p); },
  spawnPoint: function (i) { return spawnPoint(i === undefined ? 0 : i | 0); },
  hotbar: giveBuildKit,
  shopInfo: function () { return { ok: SHOP_OK, items: SHOP_ITEMS.slice() }; },
  // ---- COINS ----
  coins: function (p, n) { return n === undefined ? coinsOf(p) : addCoins(p, n | 0, "", false); },
  spend: function (p, n, what) { return spendCoins(p, n | 0, what || "it"); },
  prizes: function () { return { lobby: C.COIN_LOBBY, period: C.COIN_PERIOD, first: C.COIN_1ST, second: C.COIN_2ND, third: C.COIN_3RD, price: C.PRICE }; },
  wallet: function () { const o = {}; for (const k in S.coins) o[k] = S.coins[k]; return o; },
  chatRank: function (on) { if (on !== undefined) C.CHAT_RANK = !!on; return !!C.CHAT_RANK; },
  // ---- ADMIN ----
  // no argument = the current list; true / "*" = everybody is an admin (the offline harness and
  // a private test lobby use that); an array or a name = exactly that.
  admin: function (list) {
    if (list === undefined) return { owner: C.OWNER, admins: C.ADMINS.slice() };
    C.ADMINS = (list === true || list === "*") ? ["*"] : (Array.isArray(list) ? list.slice() : [String(list)]);
    syncAll();
    return C.ADMINS.slice();
  },
  isAdmin: function (p) { return isAdmin(p); },
  rank: function (p) { return rankTag(p) || "player"; },
  adminKeys: function () { return { cmds: Object.keys(ADMIN_CMDS), shop: ADMIN_SHOP_KEYS.slice() }; },
  // ---- the slow flying text ----
  // ---- the static on-screen text ----
  tut: function (on) { if (on !== undefined) C.TUTORIAL = !!on; return !!C.TUTORIAL; },
  hud: function (o) {
    o = o || {};
    if (o.stay) C.HUD_STAY = o.stay;
    if (o.on !== undefined) C.HUD = !!o.on;
    return { on: !!C.HUD, stay: C.HUD_STAY, big: C.HUD_BIG, small: C.HUD_SMALL, top: C.HUD_TOP };
  },
  // what is on a player's screen right now (the static lines and how long they have left)
  hudNow: function (p) {
    const o = {}, h = S.hud[p] || {};
    for (const k in h) o[k] = { text: h[k].text, left: Math.round((h[k].until - S.t) * 10) / 10 };
    return o;
  },
  // ---- COSMETICS ----
  cos: function (p, trail, aura) {
    const c = cosOf(p);
    if (trail !== undefined) c.trail = trail;
    if (aura !== undefined) c.aura = aura;
    applyCos(p, true);
    return { trail: c.trail, aura: c.aura };
  },
  own: function (p, key) { if (key) markOwned(p, key); return S.owns[nm(p)] || {}; },
  cosState: function (p) { return { trail: cosOf(p).trail, aura: cosOf(p).aura, owned: Object.keys(S.owns[nm(p)] || {}) }; },
  cosInfo2: function () { return { trailN: S.trailN | 0, preset: !!S.trailPreset, errs: (S.cosErr || []).slice(), noParticles: !!S.noParticles, tex: S.trailTex || "", bad: S.trailBad ? Object.keys(S.trailBad) : [], auraN: S.auraN | 0, light: !!C.AURA_LIGHT }; },
  testCos: function (p) { return handleTest(p, ["test", "cos"]); },
  cosInfo: function () { return { trails: TRAILS.map(function (t) { return { key: t[0], name: t[1], texture: t[3], image: t[4] }; }), auras: AURAS.map(function (a) { return { key: a[0], name: a[1], colour: a[2], image: a[4] }; }) }; },

  // debug/status hook (also used by the offline test simulator)
  debug: function () {
    const plots = {};
    for (const k in S.players) plots[k] = S.players[k].plot;
    return {
      phase: B.phase, on: B.on, plan: (B.total || B.n), checked: B.n, placed: B.placed, total: B.total, scope: B.scope || C.VERIFY_SCOPE,
      pass: B.vpass, miss: B.nMis || 0, pend: B.pend, dirty: B.dirtyN, pendingOps: B.pending, repass: B.repass, stall: B.stuckSince,
      vqLen: B.vpi, vqi: (B.vscanList ? B.vscanList.length - B.vscanI : 0), vnext: B.dirtyN, failWhy: B.failWhy,
      ops: B.oN, cleanOps: B.cleanN, checked: B.vchecked, planes: B.gzn, mis: B.nMis || 0,
      cleanDone: Math.round(B.cleanDone), cleanTotal: B.cleanTotal,
      cleanCols: B.cols.length, cleanPend: B.colsNext.length, cops: B.copsTmp.length,
      colI: B.colI, colHas: B.colState ? 1 : 0, colKey: B.colState ? B.colState.key : "", colStuck: B.cleanStuck,
      rq: S.rq.length - S.rqi, game: S.phase, round: S.round, order: S.order.length,
      ready: S.ready, theme: S.theme, isFinal: S.isFinal, best: Object.keys(S.best).length,
      editCells: (function () { let n = 0; for (const k in S.edits) n += Object.keys(S.edits[k]).length; return n; })(),
      solo: soloNow(), plots: plots, edits: Object.keys(S.edits).length, calls: B.calls,
      boot: S.bootPending ? 1 : 0, bootT: Math.round((S.t - S.bootAt) * 10) / 10,
      buildT: Math.round((S.t - (B.startT || 0)) * 10) / 10, dragFlow: C.DRAG_FLOW ? 1 : 0, cleans: S.cleans | 0, qDropped: S.qDropped | 0,
      ver: VER, aimSrc: S.aimSrc || "", strokes: S.strokes | 0, strokeN: S.strokeN | 0,
      saveOK: SAVE_OK ? 1 : 0, profiles: Object.keys(PROF).length, saves: Object.keys(SAVE_AT).length,
      lock: C.SHELL_LOCK ? 1 : 0, guard: C.SHELL_GUARD ? 1 : 0, guardLap: SG.lap, guardFix: SG.fixed,
      banned: BAN_N, bannedNow: BAN_SWEEP.length,
      banRaw: (function () { const a = BAN_STR.split("|"); let n = 0; for (let i = 0; i < a.length; i++) if (a[i]) n++; return n; })(),
      swI: S.swI ? Object.keys(S.swI).length : 0,
      strikes: (function () { let n = 0; for (const k in S.strik) n += S.strik[k]; return n; })(),
      keep: C.BAN_KEEP ? 1 : 0, seen: S.banSeen ? Object.keys(S.banSeen).length : 0,
      fills: S.fillN | 0, fillCells: S.fillLast | 0,
      lastPaint: (function () { const k = Object.keys(S.players)[0]; return k && S.players[k].lastPaint ? S.players[k].lastPaint : C.DEF_PAINT; })(),
      slotAt: (function () { let n = 0; for (const k in S.players) n += (S.players[k].scanI | 0); return n; })(),
      boost: S.t < (SG.boostUntil || 0) ? 1 : 0,
      coins: (function () { const k = Object.keys(S.players)[0]; return k ? coinsOf(k) : 0; })(),
      rank: (function () { const k = Object.keys(S.players)[0]; return k ? (rankTag(k) || "player") : "player"; })(),
      owner: C.OWNER, admins: C.ADMINS.slice(),
      hud: Object.keys(S.hud).length, hudStay: C.HUD_STAY, hudOn: C.HUD ? 1 : 0,
      trail: (function () { const k = Object.keys(S.players)[0]; return k ? (cosOf(k).trail || "") : ""; })(),
      aura: (function () { const k = Object.keys(S.players)[0]; return k ? (cosOf(k).aura || "") : ""; })(),
      prices: { first: C.COIN_1ST, second: C.COIN_2ND, third: C.COIN_3RD, lobby: C.COIN_LOBBY, period: C.COIN_PERIOD, item: C.PRICE },
    };
  }
};
// ---------------- INIT ----------------
// Nothing heavy happens here: planning the arena + allocating the verify map is
// DEFERRED to the first tick, because bloxd gives world-code init a tight
// memory budget (building the plan at init threw "out of memory").
const S_BOOT_DELAY = 0.3;
S.bootPending = !!C.AUTO_BUILD;
S.bootAt = S_BOOT_DELAY;
if (!C.AUTO_BUILD) tell("PAINT A CANVAS loaded - arena NOT built. Run /test rebuild", "gold");



