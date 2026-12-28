import * as THREE from "three";
import { createStage, cssColor, nodesIn } from "@/components/three/stage";
import { GREEN, RED, YELLOW, makeLights } from "@/components/three/signalModel";
import { makeSignal } from "@/components/three/signals";
import { COACHES, UNIT, bezier, clearGroup, makeTrack, pixelFit, trainLength, viewDistance } from "@/components/three/track";

// Pixels and seconds, like the tracks on the page.
const START = 26;
const CRAWL = 17; // While the signal is red.
const FULL = 165;
const ACCEL = 120;
const STOP_SHORT = 14;
const EASE_OFF = 3.2; // Seconds of running room kept before a red signal.
const YELLOW_SECONDS = 0.35;
const TAIL = trainLength(COACHES);

/**
 * The page's own train carries the message to the inbox. The signal in the
 * middle stays red until the mail server accepts the mail. Until then the train
 * only rolls towards it, slower the closer it gets, so it is still moving when
 * the signal clears.
 */
export function mount(host) {
  const inbox = nodesIn(host).get("inbox");
  const spot = new THREE.Vector3();
  const world = new THREE.Group();
  world.scale.setScalar(1 / UNIT);
  let status = "sending";
  let sentFor = 0;
  let head = START;
  let pace = CRAWL;
  let track = null;
  let signal = null;
  let signalAt = 0;

  const paint = () => {
    track.uniforms.uLight.value.copy(cssColor("--foreground"));
    track.uniforms.uPaper.value.copy(cssColor("--background"));
  };

  const build = (width, height) => {
    clearGroup(world);
    const [left, right] = [-width / 2, width / 2 - 36];
    track = makeTrack(bezier([left, -17], [left * 0.3, -17], [right * 0.35, -4], [right, -4]), { fadeStart: 24 });
    signalAt = track.length * 0.54;
    signal = makeSignal(track, signalAt, { distance: viewDistance(height) });
    spot.set(right, -4, 0).divideScalar(UNIT);
    world.add(track.mesh, signal.mesh);
    paint();
  };

  const stage = createStage(host, {
    shared: true,
    fit(width, height) {
      build(width, height);
      return pixelFit(width, height);
    },
    onTheme: paint,
    onFrame({ time, delta, still }) {
      if (status === "sent") sentFor += delta;
      const aspect = status !== "sent" ? RED : sentFor < YELLOW_SECONDS && !still ? YELLOW : GREEN;
      if (aspect === GREEN) {
        pace = Math.min(FULL, pace + ACCEL * delta);
      } else {
        const room = Math.max(0, signalAt - STOP_SHORT - head);
        const wish = status === "failed" ? 0 : Math.min(CRAWL, room / EASE_OFF);
        pace += (wish - pace) * Math.min(1, delta * 4);
      }
      if (still) head = status === "sent" ? track.length + TAIL : signalAt - STOP_SHORT;
      else head += pace * delta;

      const { uHead, uPace, uBase } = track.uniforms;
      uHead.value = head;
      uPace.value = pace / FULL;
      // The whole line lights up once the road is clear.
      uBase.value += ((status === "sent" ? 0.8 : 0.35) - uBase.value) * 0.08;
      signal.show(aspect, { still });
      signal.turn(time);
      stage.place(inbox, spot);
      if (head > track.length) inbox.dataset.on = "true";
    },
  });
  stage.scene.add(world, ...makeLights());
  stage.begin();
  return {
    update(next) {
      status = next.status;
    },
    dispose: stage.dispose,
  };
}
