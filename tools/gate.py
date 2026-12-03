#!/usr/bin/env python3
"""Run the browser test gate in one command.

Every ``tests/run_*.py`` boots the real game in headless Chrome, prints
``PASS``/``FAIL`` lines and an ``OVERALL:`` verdict. This runs all of them,
preflights the boot bundle so a suite cannot test stale code, prints one line
per suite with the failing check names, and exits non-zero if anything failed.

A suite that owes an ``OVERALL:`` verdict (the browser suites, plus the
Python-only checks that print one) passes only on ``OVERALL: PASS``. Exit 0
with no ``FAIL`` line is not enough: a browser suite that dies after its first
PASS line exits 0 with partial output and used to be marked green. The purely
Python checks with no verdict still just need exit 0, no ``FAIL``, and a PASS.

    python tools/gate.py                    # every suite
    python tools/gate.py --list             # suite names only
    python tools/gate.py --only cp,save     # substring match on the name
    python tools/gate.py --jobs 4           # four suites at a time
    python tools/gate.py --timeout 900      # seconds per suite

The bundle preflight matters: ``tests`` load ``src/boot/core.min.js``, so a
stale bundle means every suite is grading yesterday's code and passing.
"""

from __future__ import annotations

import argparse
import ast
import json
import os
import re
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TESTS = ROOT / "tests"
BUNDLER = ROOT / "tools" / "boot-bundle.py"
JS_PARSE = ROOT / "tools" / "js-parse.py"
CHROME_CANDIDATES = (
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
)


def suite_name(runner: Path) -> str:
    stem = runner.stem
    if stem.startswith("run_"):
        stem = stem[4:]
    if stem.endswith("_test"):
        stem = stem[:-5]
    return stem


# Shared harness modules, not suites: they import into a runner and print no
# verdict of their own, so running them directly proves nothing.
HARNESS = {"run_page_test.py"}

# Measurement harnesses: they print a table and deliberately do not judge the
# numbers (see their docstrings), so there is no PASS line to demand. They still
# have to finish cleanly: exit 0, no FAIL line, and something on stdout. Without
# this set the performance rig was the gate's one permanent red, which taught
# everyone to ignore a red.
REPORT_ONLY = {"large_save_perf"}

# A suite whose own runner budgets more time than the gate default is not a
# failure, it is a budget mismatch: legwear_tier rasterises every leg style,
# palette, turn frame and size in headless Chrome and defaults to 900s, so the
# 600s gate budget killed it mid-run and reported a bare timeout. The override
# only ever raises the budget.
SUITE_TIMEOUTS = {"legwear_tier": 960}

# Checks that must actually run, not merely pass: a suite that quietly drops
# one still reports PASS for the suite. Each entry names a check its suite
# has to print, so a deleted or renamed guard shows up in the release
# summary instead of disappearing with it.
REQUIRED_CHECKS = {
    "puffverse": [
        "the tier populations sum to the founding 1,000",
        "no two species share a name",
        "every species maps to a real game element",
        "the four rulers close the catalog",
        "the frontier keeps minting past #1000",
        "an ID past the minted frontier is refused",
        "the panel reaches a frontier species by number",
        "the founding catalog keeps its fingerprint",
        "the tables are frozen against edits",
        "every colour is a six-digit hex",
        "form ladders climb in level",
        "the nine tiers keep nine colour laws",
        "tier names are registered for translation",
        "re-entering the tab does not stack hatch handlers",
        "hatching a catalog egg spends Stardust and tags the sprite",
        "a species identity survives a save round-trip",
        "the crown cards offer a court claim",
        "every ordinary species has a Stardust price",
        "a crown answers to its court, not the shelf",
        "a crown cannot be bought with Stardust",
        "a crown is claimed only when its court is kept",
        "a kept court earns the crown, free of Stardust",
        "a court ruler cannot be claimed twice",
        "a crown without its court is refused",
        "the egg carries its species element and rarity weight",
        "the hatched sprite keeps its species name and element",
        "a short purse refuses without charging",
        "the kept lens shows only what is in the Nest",
        "every rung names the stage the game uses",
        "a family chip narrows the catalogue",
        "a region chip narrows the catalogue",
        "find me one lands on a species you do not keep",
        "a bought species egg waits in the Nest under its species name",
        "the detail card names the species",
        "a row shows the family kit and the form each slot unlocks at",
        "every family fights with a named kit",
        "a Winterfire species wears its own markings",
        "a prototype family draws a sprite portrait",
        "the swatch is one toggle away",
        "inlined sprite portraits share no SVG ids",
        "ten authored families carry five forms each",
        "a family with authored forms shows them on its rows",
        "kit slots unlock with the five forms",
        "every kit is reachable and shares one form spine",
        "every rarity tier changes the numbers, not just the colours",
        "the stat modifier climbs with the tier ladder",
        "a catalogue sprite fights on its own tier",
        "the form a sprite wears lifts the fight",
        "a Puffverse Baby fights on the game scale, not the card scale",
        "a creature’s power list names its rarity tier",
        "a bought egg carries the tier its fight will use",
        "every row wears its species shell",
        "sorting by price orders the catalogue",
        "the stats count families complete",
        "a species kept twice says so",
        "a saved species without its tier still fights on it",
        "the living world quotes the fight, not the element",
        "every kept species fights on the tier the catalogue names",
        "every form lifts the fight and every tier lifts the form",
        "the core breed bands match the catalogue populations",
        "the core family elements match the catalogue",
        "a breed never out-ranks its better parent",
        "a bred child is a real species in a tier its parents reached",
        "a crown already at court cannot be bred twice",
        "an egg merge breeds a catalog species",
        "a bred species wears its own family element",
        "rarity gives off light in the list",
        "a row draws the rarity's light",
        "breeding odds name both reachable tiers",
        "the merge panel quotes the breeding odds",
        "a merge of two plain eggs still says new breed",
        "every tier earns a title at Ascended",
        "the row names the title its tier earns",
        "no catalogue tier is clamped onto the same game rung",
        "the row states what its rarity buys",
        "the row you own says so",
        "the family filter narrows to one family",
        "the hub lists the catalog and filters it",
    ],
    "asset_stamps": [
        "the shipped page carries current stamps",
        "a stale stamp fails the check",
        "writing repairs the stamp to the shipped one",
        "the boot tag is the bundle digest it ships",
        "a stamp does not depend on line endings",
    ],
    "bundle_report": [
        "every recorded bundle size matches its file",
        "an over-budget payload fails the guard",
        "the report ranks the heaviest modules",
    ],
    # The hub's hybrid table and the Nursery's HYBRID_NAMES are two hand-written
    # copies of the same recipes; this suite compares them live.
    "kingdom_hybrids": [
        "the Kingdom hybrid table loads with the hub",
        "every Kingdom hybrid names two real families",
        "every Kingdom hybrid is registered in HYBRID_NAMES",
        "the registered hybrid name matches the hub name",
        "no two Kingdom hybrids claim the same species pair",
    ],
    # The hub is the widest surface in the game; these are the guards that keep
    # its numbers, tiers, readiness and purchases honest.
    "sprite_kingdom": [
        "the Kingdom route loads its tables",
        "the hub exposes the read helpers it renders from",
        "the hub reads the seeded save, not its own table",
        "the hero counts match the progress function",
        "the score is the sum of its five published weights",
        "the panel is a tabpanel labelled by the active tab",
        "an arrow key walks the tablist and paints its panel",
        "the sky charts panel names its own seven and links the atlas",
        "every structure reports a tier, and a locked one reports none",
        "each structure lights exactly the tiers it has reached",
        "every structure has three distinct, widening tier gates",
        "the Royal Castle climbs its three rungs instead of jumping to the last",
        "every Kingdom hybrid reports readiness from both parent levels",
        "the hero always names the nearest locked door",
        "hatching a family egg buys the real Nest egg and charges Stardust",
        "the Story tab splits into one section per system",
        "each Story section paints only its own panel",
        "the Story rail walks with the arrow keys",
        "exactly one seasonal court is live, whatever the month",
        "the hub rails follow the app language",
        "the hub's status words follow the app language",
        "the hub reopens on the tab it was left on",
        "every quest group is drawn once with every quest",
        "the hero counts its tables, not fixed numbers",
        "an egg you cannot afford is disabled and names the shortfall",
    ],
    "native_breed_index": [
        "the wiki breed index renders the shared native row list",
        "every native breed has a wiki article link",
        "the atlas tier and band sections carry every shared native row",
        "the shared native index has no duplicate rows",
    ],
    "away_digest": [
        "the game boots with an away save",
        "the away digest opens on load",
        "it names the sprite that lost care",
        "it reports the care that drained",
        "at-home care is not reported as lost",
        "the broken care streak is reported",
        "hotel coins accrued are reported",
        "a ready egg is reported",
        "the worst sprite gets the repair button",
        "repairing feeds the worst sprite",
        "the repair is paid for from the purse",
        "the digest closes after a repair",
        "a quick reload boots",
        "a quick reload stays quiet",
    ],
    "tiers": [
        "ten precise ages inside the six coarse Ascension ages",
        "age multipliers match the brief",
        "ten rarities with the brief’s multipliers",
        "the mortal ladder is exactly tiers 1-100, with no repeats",
        "eleven bands cover 1-1000 with no gap or overlap",
        "every band edge resolves to the right title and grade",
        "tier 1000 is the one unique seat",
        "ability counts scale from 1 passive to 8 passives and 6 ultimates",
        "ascended rarities unlock ancient, domain, world, kingdom and raid powers",
        "seventeen stats are defined and labelled",
        "a sprite’s tier comes from its precise age and its line",
        "a Secret line keeps its own name in the rank",
        "a 100-day sprite is Adolescent on the ladder, not the coarse Mature",
        "an ascended sprite enters its band and climbs with bond",
        "the Origin creature sits at tier 745, Ancient Flame V",
        "it carries eight passives, six ultimates and the ascended ability groups",
        "the world tables are stocked",
    ],
    "ascension": [
        "six age stages in the brief\u2019s day windows",
        "stage boundaries land exactly where the brief says",
        "a sprite\u2019s stage comes from its own birth timestamp",
        "twelve ranks, eight hatchable and four secret",
        "the reference rarity scale totals 100%",
        "rarity multipliers match the brief",
        "age multipliers match the brief",
        "a rank reads [RARITY + AGE]",
        "the brief\u2019s titles attach to the right ranks",
        "the brief\u2019s 30 elements are all present",
        "every element is anchored to a real Hollow element",
        "four secret paths with relics and the brief\u2019s requirements",
        "the flagship carries the whole profile",
        "a Secret line borrows the celestial slot",
        "the flagship card stats apply its claimed multiplier",
        "it has six abilities, one per kind",
        "its lore has all eight sections",
        "stats are deterministic and scale by rarity \u00d7 age",
        "the Void Path needs Ancient age, Shadow and a Void Relic",
        "cleaning keeps real ascensions only",
        "a save with two First Hollow paths keeps one seat",
    ],
    "farwild": [
        "eleven dimensions, seventeen planet kinds, twenty-five cuisines",
        "the dish shelf covers meals, snacks and drinks",
        "every planet kind points only at real scenes, skies and foods",
        "every Farwild cuisine belongs to a real world-food region",
        "a planet is a pure function of its seed",
        "every generated planet is fully populated from real Hollow content",
        "a sector is deterministic and its worlds are distinct",
        "every ID a planet can file resolves back to a record",
        "junk discovery IDs are rejected",
        "cleaning keeps real IDs, drops junk and de-duplicates",
        "the save stores IDs and facts only",
        "ranks are derived and always rise with discoveries",
    ],
    "lumi_atlas_coverage": [
        "the painted puffle atlas ships in the repo",
        "the atlas has eight frames per row",
        "the roster still has one entry per painted row",
        "every painted row has art in its idle cell",
        "every elemental variant resolves to a painted row",
        "no variant paints an empty cell",
        "no two painted rows share the same idle art",
    ],
    "shipped_art_reference": [
        "the shipped bundle can be read",
        "every runtime asset the bundle names is in the hosted tree",
        "the dev-only art stays out of the hosted tree",
        "the painted puffle atlas is still wired and shipped",
        "the hosted tree still carries every asset family the bundle loads",
    ],
    "hosting_budget": [
        "the hosting build is staged",
        "the hosted tree fits the deploy budget",
        "the hosted tree stays inside the file count",
        "no single file is near the 10 MiB upload cap",
        "the boot bundle stays inside its weight budget",
        "the build ships the stamp the origin reports",
    ],
    "content_audit": [
        "every family names a real pantry dish and feeds it",
        "every breed has an acquisition path",
        "every species has an acquisition path",
        "every guardian-only species is on a guardian bench",
    ],
    "puffle_roster": [
        "every breed carries the full family shape",
        "every breed rarity resolves on the ladder its tier names",
        "every hatch band resolves on the wide ladder",
        "every rarity tier has at least five distinct named eggs",
        "every rarity rung owns exactly one complete tier egg",
        "every tier egg has a distinct named shell shelf",
        "every tier egg band is populated and owns its species",
        "every tier egg breeds through a real family and band",
        "every tier egg survives the v2 save schema round-trip",
        "every star count sits on the ladder",
        "every habitat names a real scene or biome",
        "every breed draws a chart motif",
        "no breed stores a colour the ladder will overwrite",
        "every family element alias is derived from its puffleElement",
        "no two breeds share a name, Titan, gene, look or lore",
        "the shared breed contract finds no duplicate names, genes or family claims",
        "every family wave takes its label and count from the family",
        "Steal a Sprite reads its label and count straight off the family",
        "the family card and its wave point at each other",
        "the roster and the family card name each other",
        "a wave chip opens the roster its family counts",
        "the invented-tier note reaches its record, collection entry and breed sheet",
        "a family never charges less for a higher tier",
    ],
    "treasure_hunters": [
        "the season family records exactly the seventeen sprites",
        "the family names the collection flag its sprites carry",
        "every season sprite is a Sprite Puffle row",
        "the collection flag marks the seventeen and nothing else",
        "the collection wave counts the family",
        "every season sprite links its own wave from its breed sheet",
        "two secret keepers gate on the flag at 8 and 17",
        "the seventeenth reward is the exotic one",
        "each keeper clue names its count and the family",
        "both keepers are registered Vault species",
        "every season sprite has an acquisition path",
        "every season sprite sells a Fortune and a Cursed shell",
        "the finish keys keep the gold shell naming",
        "every season puffle names the sprite power its gene follows",
        "each puffle power is a tuned sibling, never a copy of its sprite",
    ],
    "sprite_muffle_family": [
        "nine clans, three breeds each",
        "every breed carries the full family shape",
        "every clan ability exists in the ability table",
        "every muffle ability paints a known aura",
        "every breed carries its clan’s ability pair",
        "every breed colour and star count is its tier’s",
        "every muffle habitat hosts its breed",
        "every breed reached the species, egg, gene and family tables",
        "no muffle reuses a puffle name and no two muffles share one",
        "every clan climbs a three-rung skill ladder",
        "clan abilities stay with their clans",
        "the clan sheet lists every clan and every breed",
        "a muffle reaches the family card under its own label",
    ],
    "sprite_ruffle_family": [
        "nine ranks, forty-two families, every rank populated",
        "every family owns its breeds and no breed is an orphan",
        "every Ruffle carries its full row shape and all four tastes",
        "every family has one reserved signature and every breed wears it",
        "every Ruffle ability paints a known aura",
        "every Ruffle colour and star count is its tier’s",
        "every Ruffle habitat hosts its breed",
        "every Ruffle reached the species, egg, gene and family tables",
        "no Ruffle reuses a Puffle or Muffle name and none repeat",
        "every family climbs a three-rung skill ladder",
        "the legendary, mythic, primordial, corrupted and occupation ranks are complete",
        "both evolution roads are declared",
        "the kingdom sheet lists every family, breed, taste and toy",
        "a Ruffle reaches the family card under its own label",
    ],
    "install_chips": [
        "the game is mounted before the nudges are measured",
        "two nudges show one chip at a time",
        "the chip sits clear of the tab bar",
        "the chip sits clear of the care dock when one is shown",
        "the screen reserves room under the chip",
        "dismissing one releases the next",
        "the shelf leaves the screen once the queue is empty",
        "no care or navigation control is under the chip",
    ],
    "packed_boot_route": [
        "the boot route inflates the packed bundle into JavaScript",
        "the route sends no content-encoding for the edge to drop",
        "the route probes the magic bytes on a tee instead of buffering",
        "the hosting build still ships only the packed copy",
        "the published boot URL matches the bundle it ships",
        "the published worker names the build it caches",
        "the shipped packed bundle decodes to the boot script",
    ],
    "cutover_preflight": [
        "a complete pre-cutover policy passes its source checks",
        "a complete post-cutover policy passes its source checks",
        "a mismatched site.json and worker switch fails",
        "the wrong switch state for the phase fails",
        "a worker naming another canonical host fails",
        "a worker with no manual switch fails",
        "public DNS addresses pass",
        "private-only DNS addresses fail",
        "a DNS lookup error fails",
        "a redirect to the expected URL passes",
        "a redirect to the wrong URL fails",
        "a staged build naming the expected host passes",
    ],
    "live_site_policy": [
        "the pre-live platform host stays indexable while the canonical domain is dead",
        "the pre-live platform host stays indexable over http",
        "the pre-live platform host stays indexable in upper case",
        "the pre-live platform host stays indexable when its configured origin is upper case",
        "the pre-live platform host turns noindex once the canonical domain answers",
        "the pre-live platform host over http turns noindex once the canonical domain answers",
        "the pre-live platform host in upper case turns noindex once the canonical domain answers",
        "the preview host is a duplicate whether or not the canonical domain answers",
        "the preview host over http is still a duplicate",
        "the preview host in upper case is still a duplicate",
        "the canonical host is indexable whether or not the canonical domain answers",
        "the canonical host over http is indexable",
        "the canonical host in upper case is indexable",
        "a host that is neither the pre-live origin nor canonical is a duplicate",
        "an empty pre-live origin treats every non-canonical host as a duplicate",
        "the worker reporting index outranks a pre-live site.json",
        "the worker reporting index outranks a live site.json",
        "the worker reporting noindex outranks a pre-live site.json",
        "the worker reporting noindex outranks a live site.json",
        "an unrecognised policy value falls back to a pre-live site.json",
        "an unrecognised policy value follows a live site.json and noindexes the host",
        "the worker reporting index outranks the preview and canonical host rules",
        "the worker reporting noindex outranks the preview and canonical host rules",
    ],
    "live_pair": [
        "the paired check compares preview and production stamps",
        "the paired check runs the live-site audit for both origins",
        "the live-site audit receives the staged build",
        "the site audit invokes check-live-site.py for its origin",
        "a stale preview fails the paired check",
        "a stale production fails the paired check",
        "a failing live-site audit fails the paired check",
        "the metadata-only mode skips both site audits",
        "verify-deploy sends two origins to the paired check",
    ],

    "worker_host_policy": [
        "the shipped worker still carries every switch this suite flips",
        "a canonical page is indexable",
        "duplicate hosts are noindexed and name the canonical",
        "the platform production host is indexable until the domain answers",
        "the version route reports the policy this deploy enforces",
        "loopback hosts are never noindexed",
        "an unknown path falls back to the shell without being indexed",
        "a POST never falls back to the shell",
        "a missing image stays a 404",
        "pages carry the security headers",
        "https pages advertise HSTS",
        "an http page moves to the same https URL",
        "the document shell revalidates",
        "a bare index request revalidates too",
        "the atlas page revalidates",
        "a build-hashed boot request is cached for a year, immutably",
        "a bare boot request stays correctable",
        "a boot request with another query stays correctable",
        "a build-hashed route chunk is immutable",
        "an un-hashed route chunk is not immutable",
        "the atlas file name redirects permanently to its page",
        "the atlas page itself is served, not redirected",
        "a preview page 301s to the canonical host",
        "the 301 keeps the path and the query",
        "a redirect never touches /api",
        "a redirect never touches an asset read or a write",
        "loopback keeps its deep link when redirects are on",
        "redirects leave the production host alone until the domain is live",
        "the production host reports noindex once the domain is live",
        "the production host redirects once the domain is live",
        "static 404 mode answers an unknown path with 404",
        "static 404 mode still keeps the shell unindexed",
    ],
    "species_tastes": [
        "every Ruffle family loves a dish the kitchen actually sells",
        "the taste printed on the sheet is the dish the game feeds",
        "feeding the loved dish reports a favourite",
        "an ordinary dish is not a favourite",
        "feeding the refused dish is felt: reported and costed",
        "a Puffle never catches the new refusal",
        "the family’s favourite minigame pays more than another game",
        "a Ruffle and a Muffle both accept care",
        "every Ruffle has a band egg to hatch from",
        "every species has a spawn weight in its own tier",
        "a wild encounter always lands on a live species",
        "the Collection counts all three native species",
    ],
    "type_egg_family": [
        "the family browser virtualizes its initial window",
        "the picker settles from a real entrance animation, not a missing one",
        "the family search field stays fixed while the options grid scrolls",
        "the family picker scrolls inside its options grid",
        "a chosen family survives leaving and returning to the Nest",
    ],
    "sprite_data_audit": [
        "every species has an ability",
        "every ability belongs to a species",
        "every ability has a name, a description and numeric effect",
        "every elemental-family species resolves an ability path",
        "every elemental-family species resolves a canonical element frame",
        "every ability path branch has a tier 1 and tier 2",
        "every ability path element has a mastery",
        "every ability path element has a secret mutation",
        "every hybrid couple names two real parents",
        "every hybrid couple has a name",
        "every family member is a real species",
        "no species family is empty",
        "no family lists the same species twice",
        "a species in more than one family reads as a member of each",
        "every species belongs to a family",
        "every species record has a name and a palette",
        "every species has a Titan name",
        "every gear rung builds a wearable item",
        "the ability tier scales the chosen ability",
        "the ability tier bonus stays bounded",
        "gear drops never outrank the creature",
        "worn gear lifts the battle profile",
        "gear survives a save and unknown rungs are dropped",
        "the pity ladder counts four guarantees",
        "a hopeless streak pays every pity guarantee on time",
        "a seeded streak never passes a pity threshold",
        "a band hit resets exactly the counters it clears",
        "the hatch card prints every pity countdown",
        "the care sheet names the first unearned rung with its countdown",
        "every egg shell ID is unique and matches its key",
        "every egg shell names a real hatch pool",
        "every shop egg price is a positive five-coin step",
        "every tier egg price follows its declared coin step",
        "each rarity rung sells more than one egg shell",
    ],
    "tier_egg_band": [
        "a fired pity names its band in the purchase toast",
        "an ordinary purchase toast says nothing about pity",
        "buying an Ultra Tier Egg hatches a species from the Ultra band",
        "a band egg fills the band before repeating",
        "every sold band hatches a species that owns its rank",
        "one egg from every band costs exactly the shelf price list",
        "an empty wallet is refused without minting an egg",
        "a deep band sells a rotating window of species",
        "a pinned species is in the window without widening it",
        "a pinned window still keeps the named-species ceiling",
        "a pin is refused outside its band and on a whole-pool band",
        "the shop window carries the pinned species",
        "a stale pin falls out of its band",
        "a pinned species is sold outright at its named price",
        "the named price falls to one egg when the pin is all that is left",
        "a named purchase refuses a species you already own",
        "an unpinned named species cannot be bought",
        "the pin row offers the named purchase at its ceiling",
        "a pinned secret is featured in the shop card",
        "a band no species owns returns empty and charges nothing",
        "every purchasable species has exactly one band",
        "shell progress counts owned labels and fills the first gap",
        "a complete shell roster cycles from the kept labels",
        "band cards label a finished band and a wide band",
        "no shipped band is sold out",
    ],
    "flappy_pet": [
        "the Play screen lists Flappy Pet",
        "Flappy Pet opens with a full-height stage",
        "the decorative pet sits in the board corner, not in the stage flow",
        "flying through a gate scores a point",
        "the scoreboard shows the gate point",
        "hitting a gate costs a life and keeps the score",
        "three hits end the run and show the result",
        "the result keeps the points already scored",
        "every full-bleed mini-game stage fills the board",
    ],
    "spirit_page": [
        "the Spirit page opens",
        "the Food bar reads the active sprite’s hunger",
        "the Rest bar reads the active sprite’s energy",
        "Play opens the Play screen",
        "tapping the portrait pets the active sprite",
    ],
    "puffle_comforts": [
        "the detail card previews each care step against the next rung",
        "every home care button names its bond step and the next rung",
        "a family that names a favourite toy always brings it",
    ],
    "market_favourites": [
        "the market opens on every puffle’s favourite dish",
        "a secret species is not on the shopping list",
        "a dish two puffles share names both of them",
        "the hungriest resident’s dish is first",
        "the favourites sit at the top of the market list",
        "searching the feed sheet narrows both lists",
        "one tap on a favourite buys the dish and feeds that puffle",
        "a stocked favourite is fed without buying another",
        "a full resident is not charged for its favourite",
        "one tap from its own sheet feeds and closes the sheet",
        "stocking every favourite buys each missing dish once",
        "a stocked Hollow is not charged again",
    ],
    "puffle_voices": [
        "two puffles of the same species still have different voices",
        "a young puffle sounds higher than its grown self",
        "the guide names the favourite snack, toy and need",
        "chat answers what the puffle needs with its favourites",
        "the chat greeting names the snack when the puffle is hungry",
        "the Hollow line names the snack when hunger is low",
        "the browser voice never adopts itself as the phone bridge",
        "the puffle speaks its line in its own voice",
        "puffles take different installed voices when the device has them",
    ],
    "hotel_service": [
        "the Hollow hotel chip opens the hotel screen",
        "room service keeps the course you were browsing",
        "one tap on the hotel menu places one order",
        "ordering keeps the player where they were scrolled",
        "check-out keeps a home move made during the stay",
        "the hotel hero names the room the guest actually holds",
        "room service spans every course the Hollow cooks",
        "a stocked dish only pays the tray fee",
        "a loaded save repairs rooms that collide or leave the floor",
        "a loaded floor keeps only real guests and real rooms",
        "a guest checks in with every need met",
        "a checked-in guest is fed and rested by the floor",
        "the hotel desk checks a guest in and back out",
        "the service game pays the plates it carried",
        "a stay before dawn is still served by the floor",
        "a stay past dawn checks itself out and frees the room",
        "dawn checkout leaves a tip and a toast",
        "an ended stay stops topping the bars up for free",
    ],
    "cp_puffle_evolution": [
        "the early years run baby, toddler, child, juvenile and teen",
        "a trail stage-up lands on the age the level earned",
        "a trail stage-up still advances one age from a young sprite",
    ],
    "site_pages_seo": [
        "every shipped page declares a title",
        "every page has a meta description of 50 to 170 characters",
        "page titles are unique",
        "every page declares a language",
        "every page has an h1",
        "the share card is at least 1200 by 630",
    ],
    "site_build_seo": [
        "site.json names one https origin",
        "the build index carries the origin this build serves",
        "every shipped page declares its own canonical",
        "the atlas page is published at its extensionless address",
        "the wiki hub links the native breed index and atlas",
        "the native breed index stays one page",
        "the sitemap lists the wiki hub and native breed index",
        "every rarity tier has its own page",
        "the atlas links every rarity tier page",
        "every rarity tier page names its own extensionless address",
        "every rarity tier page carries breadcrumb structured data",
        "every rarity tier page has grammatical metadata",
        "the atlas share card is 1200 by 630 and its tags agree",
        "the atlas share card describes itself for link previews",
        "the home share card describes itself for link previews",
        "the staged crawl files match a fresh generation",
        "the staged build is the version src is at",
        "the declared share card is an absolute canonical URL",
        "the declared share card ships with the build",
        "the build names no host but the one it serves",
        "the worker redirects to the site.json canonical host",
        "site.json live agrees with the worker switch",
        "a pre-live build never names the unresolved domain",
        "robots.txt advertises the canonical sitemap",
        "every sitemap URL is on the origin this build serves",
        "every sitemap URL is shipped by the build",
        "every shipped HTML page is in the sitemap",
        "every local link resolves to a file the build ships",
        "the build leaves at least 1 MiB of upload headroom",
        "the atlas page is indexable",
    ],
    "android_web_assets": [
        "the Gradle asset list packages atlas.html",
        "the Gradle staging task refuses a missing or truncated atlas",
        "the fallback build refuses a missing or empty atlas",
        "the APK verifier reads the packaged atlas",
        "the home page atlas link resolves to a shipped file",
        "the atlas page is self-contained for the WebView",
    ],
    "android_release": [
        "the app targets API 36",
        "release uses its own signing config, not the debug key",
        "missing release signing is refused, not replaced with debug",
        "the APK and bundle choose different real keys",
        "the AAB path builds and verifies the upload bundle",
        "release.sh can cut the APK and the Play bundle together",
        "the existing smoke and startup gates still run on a release",
        "the APK verifier checks API 36 and the release signer",
    ],
    "check_registry": [
        "every required check is still printed by its suite",
        "no suite reads the animation clock while the virtual clock is frozen",
    ],

    "launcher_icon": [
        "the launcher icon layers fit the adaptive icon mask",
        "the launcher eye fills its rim on every icon copy",
        "the themed layer keeps the puffle face",
        "a dot-in-a-rim icon is refused",
        "a blank themed layer is refused",
        "a silhouette that is mostly holes is refused",
    ],
    "brand_assets": [
        "every brand surface is the size the launcher draws",
        "the launcher art still matches the tracked master",
        "the themed face survives a 32px icon",
        "the web manifest points at real icons",
        "the atlas share card matches the master",
        "a drifted brand file is refused",
    ],


    "event_vigil": [
        "every event preset names the mote its vigil catches",
        "the Starlight Vigil is the preset that can be played",
        "a vigil short of the target files nothing",
        "a vigil at the target is kept for the day",
        "a second vigil the same day adds no second badge",
        "a vigil cannot be kept under another event",
        "the vigil opens with the live event own motes",
        "the Hollow chip names today vigil state",
    ],

    "rarity_tier_coverage": [
        "every boosted rank still matches the saved ladder snapshot",
        "inserting a tier leaves every boosted rank on the same tier",
        "no inserted rung sits on a saved step below the old top",
        "a saved boost replays to the tier it hatched as",
        "every spec rank is unique, step-aligned and increasing",
        "no band costs more than 120,000 coins for a named species",
        "every band still charges its shipped price",
        "every dusk twin keeps its base band, price, dish, habitats and Titan",
        "every dusk sigil is named after its base once",
        "every dusk twin sits behind its base in the roster",
        "no dusk sigil repeats the word Dusk Puffle",
    ],

    "weapon_trial": [
        "the Play hub lists the Weapon Trial",
        "the trial uses the active sprite tier weapon, region and boss",
        "the trial offers three stances",
        "winning the trial records the weapon, region and boss",
        "the result names the trial weapon and region",
    ],

    "world_content": [
        "world-content data and generator are available",
        "the 32-field schema is complete",
        "every required category is present",
        "every key tier resolves all nine categories",
        "weapon and item names are unique across 999 tiers",
        "weapon and item IDs are unique across 999 tiers",
        "anchor records stay stable inside a band",
        "tier 1000 is one shared first hollow record",
        "every record carries all 32 fields",
        "every record carries the six lore fields",
        "the generator reads the live tier ladder",
        "the sprite bridge derives records from tierForSprite",
        "world record lookup accepts only real IDs",
        "world save cleaning keeps real discovered IDs",
        "world save cleaning survives an old save with no world content",
        "counts match the authored content volume",
    ],

    "world_engine": [
        "World Engine data and generator are available",
        "the 32-field creature contract is complete",
        "every key tier resolves a 32-field profile",
        "all 1,000 creature names are unique",
        "the profile reads the live tier ladder",
        "the 17-stat block is derived and power follows the printed formula",
        "ability counts follow the rarity ladder",
        "mutations come from the named variants",
        "every profile carries all nine world records",
        "the profile is deterministic",
        "tier 1000 is the shared seat, not a second ladder",
        "the copy text contains all 32 labels and no undefined values",
        "the collection line tracks filed records without a new save slice",
        "record values have a stable string form",
        "the element counter answers strong, weak and neutral",
        "combat forecast respects caps and minimum damage",
        "the systems catalogue is complete and resolves against a tier",
        "the world calendar resolves a season and weather",
    ],

    "living_world": [
        "the living-world module and its tables are available",
        "a companion resolves all seven living sections",
        "care needs include thirst, stress, friendship and soul bond",
        "the daily routine carries all four cycles and every action",
        "the soul-bond gates match the brief exactly",
        "the soul bond is locked on an ordinary companion",
        "friendship 1000, trust 100, loyalty 100 and perfect care open the soul bond",
        "the soul bond unlocks all five named paths",
        "Prime Ancient and Timeless sit above Ancient without changing the tier ladder",
        "family, generation and bloodline resolve from the save",
        "the memory ladder records birth and the named milestones",
        "the connection chain runs combat to ascension in order",
        "the living card renders every living section",
        "the living record is deterministic for the same save",
    ],
}


def parsed_checks(output: str) -> dict[str, tuple[bool, str]]:
    """Every ``PASS``/``FAIL`` line a suite printed, keyed by check name."""
    found: dict[str, tuple[bool, str]] = {}
    for raw in (output or "").splitlines():
        line = raw.strip()
        for tag, ok in (("PASS ", True), ("FAIL ", False)):
            if line.startswith(tag):
                # Suites separate the check from its detail with an em dash
                # or a plain hyphen; both have to parse or a real failure
                # reads as a check that never ran.
                parts = re.split(r"\s+[\u2014\u2013-]\s+", line[len(tag):], maxsplit=1)
                name = parts[0].strip()
                detail = parts[1].strip() if len(parts) > 1 else ""
                # A check that reports twice keeps the worse verdict, so a
                # later PASS cannot paper over an earlier failure.
                previous = found.get(name)
                if previous is None or (previous[0] and not ok):
                    found[name] = (ok, detail)
                break
    return found



def discover() -> list[Path]:
    return sorted(
        (path for path in TESTS.glob("run_*.py") if path.name not in HARNESS),
        key=lambda path: path.name,
    )


def chrome_env() -> dict:
    """Runners look for CHROME_BIN; fill it in so the gate just works."""
    env = dict(os.environ)
    if env.get("CHROME_BIN"):
        return env
    for candidate in CHROME_CANDIDATES:
        if Path(candidate).exists():
            env["CHROME_BIN"] = candidate
            return env
    found = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chrome")
    if found:
        env["CHROME_BIN"] = found
    return env


def preflight(env: dict) -> bool:
    # A syntax error in one file fails every check its suite owns, so it is
    # caught here, before a browser boots, and named by file instead.
    parse = subprocess.run(
        [sys.executable, str(JS_PARSE)],
        cwd=str(ROOT), env=env, capture_output=True, text=True,
        encoding="utf-8", errors="replace",
    )
    parse_output = ((parse.stdout or "") + (parse.stderr or "")).strip()
    if parse.returncode != 0:
        print("GATE BLOCKED: a source or test script does not parse, so its suite would report every check as missing.")
        print(parse_output[:2000])
        print("Fix the syntax error, then rerun.")
        return False
    if "SKIP" in parse_output:
        print(parse_output)
    check = subprocess.run(
        [sys.executable, str(BUNDLER), "--check"],
        cwd=str(ROOT), env=env, capture_output=True, text=True,
        encoding="utf-8", errors="replace",
    )
    if check.returncode != 0:
        print("GATE BLOCKED: the boot bundle is stale, so every suite would grade old code.")
        print(((check.stdout or "") + (check.stderr or "")).strip()[:2000])
        print("Fix it with: python tools/boot-bundle.py")
        return False
    # A field written on a sprite but missing from normalizeSprite looks fine in
    # play and disappears on the next load, so it is caught before a browser
    # boots rather than by whichever suite happens to reload.
    audit = subprocess.run(
        [sys.executable, str(ROOT / "tools" / "sprite-field-audit.py"), "--check"],
        cwd=str(ROOT), env=env, capture_output=True, text=True,
        encoding="utf-8", errors="replace",
    )
    if audit.returncode == 0:
        return True
    print("GATE BLOCKED: a sprite field is written but not kept by the save normalizer, "
          "so it would vanish on reload.")
    print(((audit.stdout or "") + (audit.stderr or "")).strip()[:2000])
    print("Persist it in src/state.js, or declare it transient in tools/sprite-field-audit.py.")
    return False


VERDICT = "OVERALL"


def owes_verdict(runner: Path) -> bool:
    """Does this suite have to end on an ``OVERALL:`` verdict?

    Read from the runner itself, not its output: the suites that skip the
    verdict are exactly the ones whose truncated output would otherwise look
    green, so the decision cannot wait for a verdict to appear. Two shapes
    count: an import of the shared browser harness (``tests/run_page_test.py``,
    which prints the line through ``print_report``), or a ``print`` call that
    carries the word itself. Matching the source text would also catch runners
    that only mention the harness in prose, like the performance rig.
    """
    try:
        tree = ast.parse(runner.read_text(encoding="utf-8", errors="replace"))
    except SyntaxError:
        return False
    for node in ast.walk(tree):
        if isinstance(node, ast.ImportFrom) and node.module == "run_page_test":
            return True
        if isinstance(node, ast.Import) and any(alias.name == "run_page_test" for alias in node.names):
            return True
        if isinstance(node, ast.Call) and (getattr(node.func, "id", None) or getattr(node.func, "attr", None)) == "print":
            for arg in node.args:
                for inner in ast.walk(arg):
                    if isinstance(inner, ast.Constant) and isinstance(inner.value, str) and VERDICT in inner.value:
                        return True
    return False


def verdict(output: str) -> str | None:
    """The last ``OVERALL: <result>`` the suite printed, if any."""
    lines = [line.strip() for line in (output or "").splitlines() if line.strip().startswith(VERDICT)]
    if not lines:
        return None
    words = lines[-1].split()
    return words[1].upper() if len(words) > 1 else ""


def failure_lines(output: str, limit: int = 3) -> list[str]:
    lines = [line.strip() for line in (output or "").splitlines() if line.strip().startswith("FAIL ")]
    if not lines:
        tail = [line.strip() for line in (output or "").splitlines() if line.strip()]
        lines = tail[-limit:]
    return lines[:limit]


def run_suite(runner: Path, env: dict, timeout: float, strict: bool, report_only: bool = False) -> tuple[bool, str, float]:
    started = time.time()
    try:
        # Suites print UTF-8 (emoji in check details); Windows would otherwise
        # kill the reader thread on cp1252 and lose the failure text.
        proc = subprocess.run(
            [sys.executable, str(runner)],
            cwd=str(ROOT), env=env, capture_output=True, text=True, timeout=timeout,
            encoding="utf-8", errors="replace",
        )
        output = (proc.stdout or "") + (proc.stderr or "")
        # Trust neither the exit code alone nor the presence of the word PASS: a
        # suite that exits 0 while printing a FAIL line is a failure, and a
        # browser suite that dies mid-run exits 0 on a partial transcript. Those
        # suites owe an OVERALL verdict, so only OVERALL: PASS counts.
        has_fail_line = any(line.strip().startswith("FAIL ") for line in output.splitlines())
        if proc.returncode != 0 or has_fail_line:
            ok = False
        elif report_only:
            # A report-only harness proves it ran by printing its table.
            ok = bool(output.strip())
        elif strict:
            result = verdict(output)
            ok = result == "PASS"
            # Name the reason in the report: exit 0 with no summary means the run
            # died mid-flight, which used to look exactly like a green suite.
            if result is None:
                output = output.rstrip() + """
FAIL no OVERALL verdict: the run ended before its summary
"""
        else:
            ok = "PASS" in output
        return ok, output, time.time() - started
    except subprocess.TimeoutExpired:
        return False, "FAIL timed out after %ds" % timeout, time.time() - started


# --changed: a path whose change can move any suite. The shell every page boots,
# the harness, the clock and the gate itself.
SHARED_PATHS = (
    "index.html", "styles.css", "styles-arcade.css", "styles-hollow-home.css", "styles-spirit-ui.css", "styles-kingdom.css",
    "manifest.webmanifest", "src/boot/", "assets/title-screen/",
    "tools/boot-bundle", "tools/gate.py", "tools/js-parse.py",
    "tests/run_page_test.py", "tests/game-harness.js", "tests/test-clock.js",
)
# Paths whose suites cannot be guessed from the filename.
PATH_SUITES = (
    (("sites/worker.js", "sites/deploy.json", "tools/check-live-site.py", "tools/check-deploy.py"),
     ("worker_host_policy",)),
    (("tools/check-live-pair.py", "tools/verify-deploy.py"),
     ("live_pair",)),
    (("site.json", "sites/worker.js", "tools/preflight-cutover.py", "docs/release-runbook.md"),
     ("cutover_preflight",)),
    (("sites/build-sites.py", "site.json", "tools/site_crawl.py",
      "sites/site-publish/", "tools/site-origin.py", "atlas.html"),
     ("site_build_seo", "site_pages_seo")),
)


def changed_paths(base: str) -> list[str]:
    """Working-tree changes since BASE, plus untracked files."""
    def git(*args: str) -> list[str]:
        proc = subprocess.run(["git", *args], cwd=str(ROOT), capture_output=True,
                              text=True, encoding="utf-8", errors="replace")
        return [line.strip().replace("\\", "/") for line in (proc.stdout or "").splitlines() if line.strip()]

    return sorted(set(git("diff", "--name-only", base)) | set(git("ls-files", "--others", "--exclude-standard")))


def suites_naming(path: str, runners: dict[str, Path]) -> list[str]:
    """Suites whose test script names this file, so a src edit runs its owners."""
    stem = Path(path).stem
    owned = []
    for name in runners:
        test = TESTS / (name.replace('_', '-') + '.test.js')
        if not test.is_file():
            continue
        body = test.read_text(encoding='utf-8', errors='replace')
        if path in body or (len(stem) > 3 and stem in body):
            owned.append(name)
    return owned


def select_changed(runners: list[Path], base: str) -> tuple[list[Path], str]:
    """Narrow a run to the suites the working tree can have moved.

    For the inner loop, not for a commit: every browser suite boots the whole
    bundle, so a ``src/`` file that only one test script names is still
    exercised everywhere. Ownership here means "the suite that is about this
    file", which is the useful default while iterating - `python tools/gate.py`
    without the flag is still the gate.

    Conservative about what it cannot place: a change on the shared boot path,
    or a code change no suite claims, runs everything.
    """
    changed = changed_paths(base)
    if not changed:
        return runners, "no changed files"
    named = {suite_name(path): path for path in runners}
    selected: set[str] = set()
    unowned: list[str] = []
    for path in changed:
        if path.startswith(SHARED_PATHS):
            return runners, "%s is on the shared boot path" % path
        hit = False
        for name in named:
            stem = name.replace('_', '-')
            if path in ("tests/run_%s_test.py" % name, "tests/%s.test.js" % stem, "tests/%s-test.html" % stem):
                selected.add(name)
                hit = True
        for prefixes, suites in PATH_SUITES:
            if path.startswith(prefixes):
                selected.update(suite for suite in suites if suite in named)
                hit = True
        if path.startswith("src/") and not hit:
            owned = suites_naming(path, named)
            if owned:
                selected.update(owned)
                hit = True
        if not hit and path.startswith(("src/", "sites/", "tools/", "tests/", "assets/", "android/")):
            unowned.append(path)
    if unowned:
        return runners, "no suite claims %s" % ", ".join(unowned[:3])
    if not selected:
        return [], "no suite source changed"
    return [named[name] for name in sorted(selected)], "%d changed file(s) -> %d suite(s)" % (
        len(changed), len(selected))


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description="Run the Sprite Hollow test gate.")
    parser.add_argument("--list", action="store_true", help="print suite names and exit")
    parser.add_argument("--only", default="", help="comma-separated substrings matched against suite names")
    parser.add_argument("--jobs", type=int, default=1, help="suites to run at once (default 1; parallel runs can make timing-sensitive suites flake)")
    parser.add_argument("--timeout", type=float, default=600.0, help="seconds allowed per suite")
    parser.add_argument("--retries", type=int, default=1,
                        help="reruns a suite that crashed without a verdict (default 1; 0 disables)")
    parser.add_argument("--no-preflight", action="store_true", help="skip the boot bundle check")
    parser.add_argument("--report", default=".artifacts/gate/report.json", help="write a JSON report here")
    parser.add_argument("--changed", nargs="?", const="HEAD", default=None, metavar="BASE",
                        help="run only the suites affected by files changed since BASE (default HEAD); "
                             "a change on the shared boot path, or one no suite claims, runs everything")
    args = parser.parse_args(argv)
    # Suite details carry emoji and the odd replacement character; Windows
    # consoles default to cp1252 and would raise mid-report.
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except AttributeError:  # pragma: no cover - very old interpreters
        pass

    runners = discover()
    if args.only:
        wanted = [part.strip().lower() for part in args.only.split(",") if part.strip()]
        runners = [path for path in runners if any(word in suite_name(path).lower() for word in wanted)]
    if args.changed:
        runners, why = select_changed(runners, args.changed)
        print("changed mode: " + why, flush=True)
        if not runners:
            print("nothing to run")
            return 0
    if not runners:
        print("no suites matched")
        return 2
    if args.list:
        for path in runners:
            print(suite_name(path))
        return 0

    env = chrome_env()
    if not args.no_preflight and not preflight(env):
        return 2

    width = max(len(suite_name(path)) for path in runners)
    jobs = max(1, args.jobs)
    started = time.time()
    results: dict[str, tuple[bool, str, float]] = {}
    runner_of: dict[str, Path] = {}

    def record(path: Path) -> None:
        name = suite_name(path)
        report_only = name in REPORT_ONLY
        strict = owes_verdict(path)
        budget = max(args.timeout, SUITE_TIMEOUTS.get(name, 0))
        ok, output, seconds = run_suite(path, env, budget, strict, report_only)
        # A suite that died without a verdict or a FAIL line usually hit transient
        # IO - a file another step was rewriting, a browser that never attached -
        # and a 45-minute run should not end red on one. Retry it once, and say so
        # in the log, so a real failure still stops the gate while a crash does not.
        retries = 0
        while (not ok and strict and retries < args.retries
               and verdict(output) is None
               and not any(line.strip().startswith("FAIL ") for line in output.splitlines())):
            retries += 1
            retry_ok, retry_output, retry_seconds = run_suite(path, env, budget, strict, report_only)
            output = output.rstrip() + "\n(retried after a crash with no verdict)\n" + retry_output
            seconds += retry_seconds
            ok = retry_ok
        results[name] = (ok, output, seconds)
        runner_of[name] = path
        print("%s  %-*s  %6.1fs%s%s" % (
            "PASS" if ok else "FAIL", width, name, seconds,
            "  (retried after a crash)" if retries else "",
            "  (report only)" if report_only else "",
        ), flush=True)

    if jobs == 1:
        for path in runners:
            record(path)
    else:
        # Reports arrive in completion order; each suite owns its own server and
        # browser, so they do not share ports.
        with ThreadPoolExecutor(max_workers=jobs) as pool:
            list(pool.map(record, runners))

    key_rows: list[tuple[str, str, bool, str]] = []
    for name, wanted in REQUIRED_CHECKS.items():
        if name not in results:
            continue
        ok, output, seconds = results[name]
        parsed = parsed_checks(output)
        missed = [check for check in wanted if check not in parsed]
        # A suite that printed nothing at all did not remove one guard: it died
        # before running (a parse error, a browser that never booted). Report
        # that once instead of calling each of its checks a missing guard.
        why = ("the suite printed no checks at all - it crashed or never booted"
               if not parsed else "the suite stopped before this check")
        for check in wanted:
            if check in missed:
                key_rows.append((name, check, False, why))
            else:
                passed, detail = parsed[check]
                key_rows.append((name, check, passed, detail))
        if missed:
            output = output.rstrip() + "".join(
                "%sFAIL required check missing: %s (%s)%s" % (chr(10), check, why, chr(10))
                for check in missed
            )
            results[name] = (False, output, seconds)

    failed = [name for name, (ok, _, _) in results.items() if not ok]
    for name in failed:
        output = results[name][1]
        print("\n%s" % name)
        for line in failure_lines(output):
            print("  " + line)
        # Point at the file that actually ran: the old hint rebuilt the name and
        # pointed at a runner that may not exist (the performance rig is
        # run_large_save_perf.py, not run_large_save_perf_test.py).
        hint = runner_of[name].relative_to(ROOT).as_posix() if name in runner_of else "tests/run_%s_test.py" % name
        print("  rerun: python %s" % hint)

    total = time.time() - started
    # A release is audited after the fact: the console text scrolls out of reach,
    # so the same verdict is written where CI and a later reviewer can read it.
    if args.report:
        report_path = ROOT / args.report
        report_path.parent.mkdir(parents=True, exist_ok=True)
        report = {
            "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "totalSeconds": round(total, 1),
            "suites": [
                {"name": name, "ok": ok, "seconds": round(seconds, 1)}
                for name, (ok, _, seconds) in sorted(results.items())
            ],
            "checks": [
                {"suite": suite, "name": check, "ok": ok, "detail": detail}
                for suite, check, ok, detail in key_rows
            ],
            "passed": len(results) - len(failed),
            "failed": failed,
            "verdict": "PASS" if not failed else "FAIL",
        }
        report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        print("report: %s" % report_path.relative_to(ROOT).as_posix())
    if key_rows:
        print("\nkey checks:")
        for suite, check, ok, detail in key_rows:
            print("  %s  %s  %s%s" % (
                "PASS" if ok else "FAIL", suite, check, (" — " + detail) if detail else "",
            ))

    print("\n%d suites | %d passed | %d failed | %.1fs" % (len(results), len(results) - len(failed), len(failed), total))
    if failed:
        print("FAILED: %s" % ", ".join(failed))
        return 1
    print("gate: PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
