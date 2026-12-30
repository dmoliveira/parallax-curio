// Curated sequence: modeling baseline, animation baseline, then the signature sculpture.
export const exhibits =
  `3|The Potter’s Signature|Shoulder radius|Shape a cobalt vessel beside its original profile.
35|Zoetrope Foundry|Stride|Spin the drum and compare twelve phases of a leaping figure.
40|The Two-Faced Sculpture|Ear height|Turn the carving a quarter turn to trade a hare for a bird.
1|The Last Light in the Tin|Arm length|Fold the lamp and inspect the clearance above its red tin.
2|The Lighthouse Keeper|Lens spacing|Rotate the lantern and follow its beam.
4|A Moth in the Letter|Wing span|Scrub the wings from a tight fold to full spread.
5|Rain Takes the Stairs|Gutter slope|Watch a blue drop cross a stepped hillside.
6|The Fossil That Never Was|Growth rate|Trace a spiral through successive shell chambers.
7|The Sea Behind the Curtain|Selected cam phase|Turn the stage around to see the wave cams.
8|The Plant That Finds the Lamp|Light position|Grow a climbing stem toward the hanging light.
9|The Mask Between Expressions|Brow angle|Raise a brow and inspect the expression in profile.
10|The Last Stone|Arch rise|Lower the timber centering beneath the keystone.
11|The Shadow Typesetter|First wire offset|Align raised wire letters with their long floor shadows.
12|The Unequal Gears|Eccentricity|Inspect a pair of elliptical toothed wheels in motion.
13|The Umbrella Tram|Canopy height|Watch the tram retract its canopy near a tunnel.
14|The Porcelain Sorter|Cam throw|Follow cups and bowls as they pass a cam gate.
15|An Elevator for the Moon|Counterweight|Balance a tiny moon opposite a sliding brass weight.
16|The Marble Photo Finish|Track bend|Compare two marbles on neighboring curved tracks.
17|The Self-Packing Chair|Leg length|Scrub a folding seat toward its compact pose.
18|The Clock That Knits|Dropped stitch|Trace a missing stitch through rows of colored loops.
19|The Last Ferry Bell|Cable slack|Watch a departing ferry pull a cable taut.
20|The Impossible Handoff|Arm reach|Bring two grippers together around a porcelain egg.
21|One Hundred Winters|Windbreak position|Inspect snow accumulation downwind of a fence.
22|A River Remembers|Boulder position|Trace the bend that develops around an obstruction.
23|The Glacier’s Negative|Ice teeth|Drag an ice block over parallel grooves.
24|The City Under the Paint|Scrape depth|Peel successive layers off an old brick facade.
25|A Tide Pool for One Hour|Reef height|Watch rising water connect rock pools.
26|The Avalanche Archive|Trench width|Split a descending field of snow around a trench.
27|The Orchard Calendar|Pruning angle|Watch an orchard canopy grow over a bench.
28|The Coral’s Autobiography|Current|Read the direction of flow in branching coral.
29|Kiln Witness|Firing heat|Inspect the lip of a vessel as its walls warp.
30|The Island in the Ice Core|Eruption year|Scrub through strata surrounding a volcanic ash band.
31|The Anamorphic Alley|View offset|See a painted fish fragment across offset wall panels.
32|The Room That Changes Size|Room skew|Orbit a tapered room with two identical occupants.
33|Six Slices, One Creature|Body taper|Compare sampled cross-sections with the creature between them.
34|The Material Forgery Desk|Roughness|Sweep a light across a folded material swatch.
36|The Reflection Tailor|Tile spread|Move colored panels around a reflective vessel.
37|A Map You Can Crumple|Pleat depth|Fold a gridded map and watch its landmarks converge.
38|Portrait in Pinholes|Plate offset|Slide pierced plates to align their openings.
39|The Stained-Glass Clock|Season|Follow colored patches as they cross the floor.
41|Lost-and-Found Footsteps|Meeting time|Trace two sets of prints toward a suitcase.
42|The Camera That Missed the Magician|Screen timing|Time a moving screen against a rabbit reveal.
43|Elevator Archaeology|Floor spacing|Ride an open lift past successive building layers.
44|The Night Market in One Suitcase|Awning reach|Unpack a miniature stall from its travel case.
45|The Train Window Loop|Foreground speed|Compare the speed of three looping scenery layers.
46|The Museum of Broken Handles|Grip clearance|Fit a curved handle to a tilted pouring vessel.
47|A Street for Two Scales|Street height|Follow a beetle along the edge of a human-sized curb.
48|The Apartment Between Frames|Occlusion|Sweep a partition across a room during a party reveal.
49|The Bridge That Draws Itself|Link length|Watch a lifting bridge drive a pencil through an arc.
50|The Town That Hears Noon|Tower position|Trace an expanding bell wave across a hillside town.`
    .split("\n")
    .map((line) => {
      const [id, title, parameter, description] = line.split("|");
      return { id: +id, title, parameter, description };
    });
