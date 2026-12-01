# E2 World 2D — Euroville build (V0.48 candidate)

A top-down pixel world you can run by opening `index.html`, or by pointing any static host at this folder.

**Live test build:** https://e2world-v067-test.harshcool.workers.dev/

## What's new

- **Euroville island + ferry** — a continent-scale second island, with a skippable water-only ferry between the E2 east cape and London harbour
- **Landmark interiors** — enterable rooms for the major Euroville monuments
- **Euroville outfits** — new clothes in the shared catalog / wardrobe
- **Ski game** — a simple SkiFree-style downhill run in the Alps (trees, rocks, flags, score + best, optional yeti)
- **Sailable sailboats** — board wooden sailboats with E, sail on water only, hop out near shore with E
- **E2 lookout** — an enterable lookout tower at Peaceful Lookout with a panorama of the whole E2 island
- **Mission Board on the wall** — large board on the left wall of the Welcome Center
- **Missions list** — a new Missions row in the player menu (tap your avatar) lists every mission, what to do, and which ones you've done; big missions still start at the Mission Board
- **Dock Fishing** — a mini mission at the E2 Marina pier: cast, wait for the **!**, reel in, catch 5 fish. The fishing mechanic, fish, sounds and Barnaby the fisherman are ported from E2 Marina 2D
- **E2 Marina rebuilt** — a proper harbour laid out after E2 Marina 2D, drawn in this game's own art: plank boardwalk, cobble harbour square with the fish shop and market stalls, an "E2 MARINA" sign over the fishing pier, two finger piers with the sailboats and speedboats moored between them, nets and a fish rack on the beach, and the marina crew (Harbor Keeper Clara, Captain Rook, Little Explorer Pip)
- **Feedback fixes** — Farm Helper no longer auto-unlocks; gold coin in toasts; clothes picker says “Select Mens/Womens Clothes”; simplified wardrobe (Hats + Shades)

## Handy shortcuts

Add these to the live URL (or your local `index.html`) as `?at=…`:

| Shortcut | Goes to |
| --- | --- |
| `?at=ski` | Alps ski hut, then opens the ski game |
| `?at=e2-lookout` | E2 Lookout Deck |
| `?at=ferry-e2` | E2 ferry dock (east cape) |
| `?at=ferry-euro` | Euroville ferry dock (London harbour) |
| `?at=euroville` | Euroville station |
| `?at=paris` | Paris / Eiffel Tower |
| `?at=london` | London |
| `?at=rome` | Rome |
| `?at=alps` | Alpine Village |
| `?at=eiffel-top` | Eiffel Tower Deck |
| `?at=missions` | Welcome Center Mission Board |
| `?at=marina` | Under the E2 Marina sign, looking down the fishing pier |
| `?at=fishing` | End of the E2 Marina pier (Dock Fishing) |
| `?at=farm` | E2 Farm |

## Run it locally

No build step. Serve this folder over HTTP (opening the file directly can block some assets):

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080/
