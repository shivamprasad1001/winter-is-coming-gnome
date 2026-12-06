import Cairo from 'cairo';
import { Cfg, FROST_STYLES, FrostEdge, SNOW_AMOUNTS, SNOW_STYLES, SnowWorld, Snowball } from '../lib/snowWorld.js';
import { SnowRenderer } from '../lib/renderer.js';

function assert(cond, msg) {
    if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

function testFlakesAndPiles() {
    Cfg.TargetFlakes = SNOW_AMOUNTS.medium;
    const world = new SnowWorld(1280, 720);
    assert(world.flakes.length === SNOW_AMOUNTS.medium, 'Initializes target flake count');

    const wins = [
        { id: 1, l: 100, t: 150, r: 600, b: 500, width: 500 },
        { id: 2, l: 400, t: 250, r: 900, b: 600, width: 500 },
    ];

    for (let i = 0; i < 120; i++) {
        world.update(1 / 24, () => wins, () => 680, 0, 0);
    }

    assert(world.piles.has(1), 'Creates snow pile for window 1');
    assert(world.piles.has(2), 'Creates snow pile for window 2');
    assert(world.groundIsTaskbar === true, 'Detects bottom taskbar/dock');
    assert(world.ground.topY === 680, 'Ground sits on taskbar top');
}

function testOcclusionAndWindowFling() {
    const prevTarget = Cfg.TargetFlakes;
    Cfg.TargetFlakes = 0;
    try {
        const world = new SnowWorld(1280, 720);
        world.flakes.length = 0;
        // Window 1 in front overlaps left side of window 2
        let wins = [
            { id: 1, l: 100, t: 100, r: 450, b: 400, width: 350 },
            { id: 2, l: 300, t: 200, r: 800, b: 550, width: 500 },
        ];
        world.update(0.1, () => wins, () => null, 0, 0);
        const p2 = world.piles.get(2);
        assert(p2.occ[0] === 1, 'Occluded left edge of back window is marked hidden');
        assert(p2.occ[p2.count - 1] === 0, 'Exposed right edge of back window is not occluded');

        const p1 = world.piles.get(1);
        for (let c = 10; c < 50; c++) p1.add(c, 10);
        const beforeTotal = p1.total;
        assert(beforeTotal > 0, 'Added snow to front window');

        // Move window 1 -> flings snow off as clumps
        wins = [
            { id: 1, l: 160, t: 120, r: 510, b: 420, width: 350 },
            { id: 2, l: 300, t: 200, r: 800, b: 550, width: 500 },
        ];
        world.update(0.1, () => wins, () => null, 0, 0);
        assert(p1.total === 0, 'Moving window clears its snow pile');
        assert(world.flakes.some((f) => f.clump), 'Moving window spawns falling snow clumps');
    } finally {
        Cfg.TargetFlakes = prevTarget;
    }
}

function testRollPushStackSnowman() {
    const world = new SnowWorld(1280, 720);
    const wins = [{ id: 1, l: 100, t: 200, r: 700, b: 600, width: 600 }];
    world.update(0.1, () => wins, () => 680, 0, 0);

    const p1 = world.piles.get(1);
    for (let c = 5; c < 180; c++) p1.add(c, 12);

    // Roll 3 snowballs on window 1, lifting cursor off snow between rolls
    for (let x = 150; x <= 230; x += 6) world.update(1 / 24, () => wins, () => 680, x, p1.topY - 2);
    world.update(1 / 24, () => wins, () => 680, 230, p1.topY + 40);
    for (let x = 310; x <= 390; x += 6) world.update(1 / 24, () => wins, () => 680, x, p1.topY - 2);
    world.update(1 / 24, () => wins, () => 680, 390, p1.topY + 40);
    for (let x = 470; x <= 540; x += 6) world.update(1 / 24, () => wins, () => 680, x, p1.topY - 2);
    world.update(1 / 24, () => wins, () => 680, 540, p1.topY + 40);

    assert(world.balls.length === 3, `Expected 3 rolled snowballs, got ${world.balls.length}`);
    const [r1, r2, r3] = world.balls;
    assert(r1.r > Cfg.BallStartRadius, 'Rolled snowball grew from snow pile');

    assert(world.mouseDown(r2.x, r2.y), 'Grabbed snowball 2');
    world.update(1 / 24, () => wins, () => 680, r1.x, r1.y - r1.r - r2.r);
    world.mouseUp();
    assert(r2.below === r1, 'Snowball 2 stacked on snowball 1');

    assert(world.mouseDown(r3.x, r3.y), 'Grabbed snowball 3');
    world.update(1 / 24, () => wins, () => 680, r2.x, r2.y - r2.r - r3.r);
    world.mouseUp();
    assert(r3.below === r2 && r2.decor === 2 && r3.decor === 1, '3 stacked balls form snowman body & head');
}

function testFairyLightsAndCairoRender() {
    const world = new SnowWorld(1280, 720);
    world.lightsOn = true;
    const wins = [{ id: 1, l: 100, t: 150, r: 600, b: 500, width: 500 }];
    for (let i = 0; i < 40; i++) world.update(1 / 24, () => wins, () => 680, 0, 0);

    const ls = world.lights.get(1);
    assert(ls && ls.bulbs.length > 5 && ls.wire.length > 10, 'Fairy light string & bulbs generated');

    const b1 = new Snowball();
    b1.x = 300; b1.y = 665; b1.r = 16; b1.pile = world.ground;
    const b2 = new Snowball();
    b2.x = 300; b2.y = 640; b2.r = 13; b2.below = b1; b2.decor = 2;
    const b3 = new Snowball();
    b3.x = 300; b3.y = 618; b3.r = 10; b3.below = b2; b3.decor = 1;
    world.balls.push(b1, b2, b3);

    const surf = new Cairo.ImageSurface(Cairo.Format.ARGB32, 1280, 720);
    const cr = new Cairo.Context(surf);
    const renderer = new SnowRenderer();
    renderer.renderWorld(cr, world);
    cr.$dispose();
    renderer.destroy();
}

function testFrostedEdges() {
    const world = new SnowWorld(1280, 720);
    assert(world.frost.size === 0, 'No frost while the feature is off');

    world.frostOn = true;
    // Window 1 is in front and overlaps the right side of window 2; window 3 is fullscreen.
    const wins = [
        { id: 1, l: 500, t: 150, r: 900, b: 450, width: 400 },
        { id: 2, l: 100, t: 100, r: 700, b: 500, width: 600 },
        { id: 3, l: 0, t: 0, r: 1280, b: 720, width: 1280, fs: true },
    ];
    world.update(0.1, () => wins, () => null, 0, 0);
    world.update(0.1, () => wins, () => null, 0, 0);
    assert(world.frost.has(1) && world.frost.has(2), 'Frost is created for normal windows');
    assert(!world.frost.has(3), 'Fullscreen windows are not frosted');

    const f2 = world.frost.get(2);
    assert(f2.alpha > 0 && f2.alpha < 1, 'Frost fades in gradually');
    let last = f2.alpha;
    for (let i = 0; i < 24 * 5; i++) {
        world.update(1 / 24, () => wins, () => null, 0, 0);
        assert(f2.alpha >= last - 1e-9, 'Frost fade-in never goes backwards');
        last = f2.alpha;
    }
    assert(f2.alpha === 1, 'Frost finishes freezing');
    assert(f2.occ.length === 1 && f2.occ[0].l === 500, 'Back window records the window in front of it');
    assert(world.frost.get(1).occ.length === 0, 'Front window has nothing in front of it');
    assert(f2.glints.length >= 15 && f2.icicles.length >= 12, 'Frost has glints and icicles');
    for (let i = 0; i < f2.icicles.length; i += 4) {
        assert(f2.icicles[i + 2] <= Cfg.IcicleMax && f2.icicles[i] > 0 && f2.icicles[i] < f2.w, 'Icicles stay within the window width and max length');
    }

    // Once fully faded in and painted, stationary windows must never mark frost dirty per frame.
    const f1 = world.frost.get(1);
    f1.dirty = false;
    f2.dirty = false;
    const occ0 = f2.occ[0];
    for (let i = 0; i < 60; i++) {
        world.update(1 / 24, () => wins, () => null, 0, 0);
        assert(!f1.dirty && !f2.dirty, 'Settled frost does not mark itself dirty on idle frames');
        assert(f2.occ[0] === occ0, 'Occlusion entries are reused instead of recreated each frame');
    }

    // Size changes are debounced: frost stays hidden without rebuilding while resizing.
    const resizingStep = wins.map((w) => (w.id === 2 ? { ...w, r: 730, width: 630 } : w));
    world.update(0.1, () => resizingStep, () => null, 0, 0);
    assert(world.frost.get(2) === f2 && world.t < f2.hideUntil, 'Resize hides frost without immediate rebuild');

    const resized = wins.map((w) => (w.id === 2 ? { ...w, r: 760, width: 660 } : w));
    world.update(0.1, () => resized, () => null, 0, 0);
    assert(world.frost.get(2) === f2, 'Frost is still debounced before 300 ms at stable size');
    for (let i = 0; i < 3; i++) world.update(0.1, () => resized, () => null, 0, 0);
    const f2b = world.frost.get(2);
    assert(f2b !== f2 && f2b.w === 660 && f2b.grow === 1, 'Resized window rebuilds frost after debounce');
    assert(f2b.alpha < 1, 'Resized window frost fades back in');

    // Moving a window briefly hides its frost.
    const moved = resized.map((w) => (w.id === 2 ? { ...w, l: 140, r: 800 } : w));
    world.update(0.1, () => moved, () => null, 0, 0);
    world.update(0.1, () => moved, () => null, 0, 0);
    assert(world.t < world.frost.get(2).hideUntil, 'Moving window hides frost while it moves');

    world.frostOn = false;
    world.update(0.1, () => wins, () => null, 0, 0);
    assert(world.frost.size === 0, 'Turning frost off removes it');

    // Frost is independent of "settle snow on windows"; snowfall, snowballs and lights still update.
    const solo = new SnowWorld(1280, 720);
    solo.frostOn = true;
    solo.windowSnow = false;
    solo.lightsOn = true;
    const probeFlake = solo.flakes[0];
    probeFlake.y = 50;
    const startY = probeFlake.y;
    for (let c = 10; c < 60; c++) solo.ground.add(c, 10);
    solo.update(1 / 24, () => wins, () => null, 60, solo.ground.topY - 2);
    assert(probeFlake.y > startY, 'Snowfall updates when frost is on and window snow is off');
    solo.update(1 / 24, () => wins, () => null, 95, solo.ground.topY - 2);
    assert(solo.balls.length >= 1, 'Ground snowballs update when frost is on and window snow is off');
    for (let i = 0; i < 4; i++) solo.update(1 / 24, () => wins, () => null, 95, solo.ground.topY - 2);
    assert(solo.frost.has(1) && solo.frost.has(2), 'Frost works with window snow turned off');
    assert(solo.piles.size === 0, 'No snow piles are created when window snow is off');
    assert(solo.lights.has(1) && solo.lights.has(2), 'Fairy lights update when window snow is off');

    const a = new FrostEdge(0, 0, 400, 300, 42);
    const b = new FrostEdge(0, 0, 400, 300, 42);
    assert(a.dots[0].length === b.dots[0].length && a.dots[0][7] === b.dots[0][7], 'Frost layout is deterministic');

    world.frostOn = true;
    for (let i = 0; i < 24 * 5; i++) world.update(1 / 24, () => wins, () => null, 0, 0);
    const surf = new Cairo.ImageSurface(Cairo.Format.ARGB32, 1280, 720);
    const cr = new Cairo.Context(surf);
    const renderer = new SnowRenderer();
    assert(SNOW_STYLES.length === 3 && FROST_STYLES.length === 3, 'Three snow styles and three frost styles defined');
    for (const style of FROST_STYLES) {
        world.frostStyle = style;
        renderer.renderWorld(cr, world);
    }
    renderer.drawGlint(cr, 11);
    cr.$dispose();
    renderer.destroy();
}

testFlakesAndPiles();
testOcclusionAndWindowFling();
testRollPushStackSnowman();
testFairyLightsAndCairoRender();
testFrostedEdges();
print('ALL_TESTS_PASSED');
