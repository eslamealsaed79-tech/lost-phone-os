/** Presentation-only springs. No React or device-store updates on animation frames. */
export type Pose = { x: number; y: number; sx: number; sy: number; opacity: number };
export const rest: Pose = { x: 0, y: 0, sx: 1, sy: 1, opacity: 1 };
const keys = Object.keys(rest) as (keyof Pose)[];
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function project(distance: number, velocity: number, size: number, threshold = .28) {
  return size > 0 && (distance + velocity * 180) / size > threshold;
}
export function rubberBand(distance: number, size: number) {
  if (size <= 0) return 0;
  return (1 - 1 / (Math.abs(distance) * .55 / size + 1)) * size * Math.sign(distance);
}
type Flight = { pose: Pose; velocity: Pose; frame: number; done?: () => void };
export class Motion {
  private flights = new Map<HTMLElement, Flight>();
  private poses = new Map<HTMLElement, Pose>();
  private heldVelocities = new Map<HTMLElement, Pose>();
  constructor(private screen: HTMLElement) {}
  private count() { this.screen.dataset.motionCount = String(this.flights.size); }
  read(node: HTMLElement): Pose { return { ...(this.poses.get(node) ?? rest) }; }
  draw(node: HTMLElement, pose: Pose) {
    this.poses.set(node, { ...pose });
    node.style.transform = `translate3d(${pose.x}px,${pose.y}px,0) scale(${pose.sx},${pose.sy})`;
    node.style.opacity = String(pose.opacity);
  }
  hold(node: HTMLElement) {
    const flight = this.flights.get(node);
    if (flight) {
      cancelAnimationFrame(flight.frame); this.heldVelocities.set(node, { ...flight.velocity });
      this.flights.delete(node); this.count();
    }
    node.style.willChange = 'transform, opacity';
    return this.read(node);
  }
  reset(node: HTMLElement) {
    this.hold(node); this.poses.delete(node); this.heldVelocities.delete(node);
    node.style.removeProperty('transform'); node.style.removeProperty('opacity'); node.style.removeProperty('will-change');
  }
  to(node: HTMLElement, target: Pose = rest, options: { from?: Pose; velocity?: Partial<Pose>; done?: () => void } = {}) {
    const old = this.flights.get(node);
    const pose = old?.pose ?? this.poses.get(node) ?? options.from ?? rest;
    const velocity = { x: 0, y: 0, sx: 0, sy: 0, opacity: 0, ...(old?.velocity ?? this.heldVelocities.get(node)), ...options.velocity };
    const destination = { ...target };
    this.hold(node);
    this.heldVelocities.delete(node);
    const settle = () => {
      // Returning to the base layout must release compositor layers. Other
      // destinations remain exact until their owner explicitly resets/removes them.
      if (keys.every(key => destination[key] === rest[key])) this.reset(node);
      else { this.draw(node, destination); node.style.removeProperty('will-change'); }
    };
    if (reducedMotion()) { settle(); options.done?.(); return; }
    const flight: Flight = { pose: { ...pose }, velocity, frame: 0, done: options.done };
    this.flights.set(node, flight); this.count(); this.draw(node, flight.pose);
    let last = performance.now();
    const frame = (now: number) => {
      if (this.flights.get(node) !== flight) return;
      if (!node.isConnected) { this.reset(node); return; }
      // Substeps keep the spring stable after a dropped frame or tab suspension.
      const elapsed = Math.max(0, Math.min((now - last) / 1000, .064)); last = now;
      const steps = Math.max(1, Math.ceil(elapsed / .008)); const dt = elapsed / steps;
      for (let step = 0; step < steps; step++) for (const key of keys) {
        flight.velocity[key] += (380 * (destination[key] - flight.pose[key]) - 36 * flight.velocity[key]) * dt;
        flight.pose[key] += flight.velocity[key] * dt;
      }
      this.draw(node, flight.pose);
      const settled = keys.every(key => Math.abs(destination[key] - flight.pose[key]) < (key === 'x' || key === 'y' ? .4 : .001) && Math.abs(flight.velocity[key]) < (key === 'x' || key === 'y' ? 4 : .01));
      if (settled) { this.flights.delete(node); settle(); this.count(); flight.done?.(); }
      else flight.frame = requestAnimationFrame(frame);
    };
    flight.frame = requestAnimationFrame(frame);
  }
  dispose() { for (const node of new Set([...this.flights.keys(), ...this.poses.keys(), ...this.heldVelocities.keys()])) this.reset(node); this.count(); }
}
