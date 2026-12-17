import {
  type SignalShape,
  clamp,
  dist,
  distanceToQuadBezier,
  getRouteControlPoint,
} from "../../engine/canvas-utils";
import { createSeededRng, getUtcDateKey } from "../../engine/prng";
import { soundEngine } from "../../engine/sound-engine";

export type RelayMode = "daily" | "endless";
export type RelayStatus = "ready" | "playing" | "paused" | "gameover";

export interface RelayHub {
  id: string;
  code: string;
  city: string;
  shape: SignalShape;
  nx: number; // normalized 0..1 inside playfield
  ny: number;
  maxRoutes: number;
  unlockedAtShift: number;
  unlocked: boolean;
  boostRemaining: number; // seconds
  pulseScale: number;
  resolvedCount: number;
}

export interface RelayNode {
  id: string;
  shape: SignalShape;
  nx: number;
  ny: number;
  queue: number;
  maxQueue: number;
  slaTimer: number; // 0 -> slaDuration
  slaDuration: number;
  isVip: boolean;
  spawnAnim: number; // 0 -> 1
  dispatchCooldown: number;
  inFlight: number;
}

export interface RelayRoute {
  id: string;
  nodeId: string;
  hubId: string;
  snapAnim: number; // 0 -> 1
}

export interface RelayPacket {
  id: string;
  routeId: string;
  nodeId: string;
  hubId: string;
  shape: SignalShape;
  isVip: boolean;
  progress: number; // 0 -> 1
  speed: number;
}

export interface RelayRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: "accent" | "ink" | "coral" | "amber";
}

export interface RelayHudSnapshot {
  status: RelayStatus;
  mode: RelayMode;
  dateKey: string;
  score: number;
  resolved: number;
  breaches: number;
  maxBreaches: number;
  slaPct: number;
  streak: number;
  bestStreak: number;
  shift: number;
  boostCharges: number;
  surgeBanner: string | null;
  elapsedSeconds: number;
  hasConnectedOnce: boolean;
  grade: string;
  breachLog: boolean[]; // compact history for shareable grid
}

export interface PlayfieldRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const MAX_BREACHES = 3;

export function computeRelayGrade(resolved: number, slaPct: number): string {
  if (resolved >= 140 && slaPct >= 97) return "S+";
  if (resolved >= 95 && slaPct >= 94) return "S";
  if (resolved >= 60 && slaPct >= 90) return "A";
  if (resolved >= 30) return "B";
  return "C";
}

export class RelayEngine {
  public mode: RelayMode = "daily";
  public dateKey: string = getUtcDateKey();
  public status: RelayStatus = "ready";

  public hubs: RelayHub[] = [];
  public nodes: RelayNode[] = [];
  public routes: RelayRoute[] = [];
  public packets: RelayPacket[] = [];
  public ripples: RelayRipple[] = [];

  public score = 0;
  public resolved = 0;
  public breaches = 0;
  public streak = 0;
  public bestStreak = 0;
  public shift = 1;
  public boostCharges = 1;
  public boostProgress = 0;
  public elapsedSeconds = 0;
  public hasConnectedOnce = false;
  public surgeBanner: string | null = null;
  public surgeBannerTimer = 0;
  public breachLog: boolean[] = []; // true = resolved block, false = breach

  // Interactive pointer drag state
  public draggingNodeId: string | null = null;
  public selectedNodeId: string | null = null;
  public draggingBoost = false;
  public pointerX = 0;
  public pointerY = 0;
  public hoveredHubId: string | null = null;
  public hoveredNodeId: string | null = null;
  public hoveredRouteId: string | null = null;

  private rng: () => number = Math.random;
  private idCounter = 0;
  private spawnTimer = 0.6;
  private surgeTimer = 28;
  private onHudChange?: (snapshot: RelayHudSnapshot) => void;

  constructor(onHudChange?: (snapshot: RelayHudSnapshot) => void) {
    this.onHudChange = onHudChange;
    this.reset("daily", false);
  }

  public getPlayfieldRect(width: number, height: number): PlayfieldRect {
    const isMobile = width < 640;
    const padX = isMobile ? 28 : Math.min(90, width * 0.07);
    const padTop = isMobile ? 88 : 96;
    const padBottom = isMobile ? 96 : 100;
    return {
      x: padX,
      y: padTop,
      w: Math.max(220, width - padX * 2),
      h: Math.max(240, height - padTop - padBottom),
    };
  }

  public toPixel(nx: number, ny: number, rect: PlayfieldRect): { x: number; y: number } {
    return {
      x: rect.x + nx * rect.w,
      y: rect.y + ny * rect.h,
    };
  }

  public reset(mode: RelayMode, startImmediately = true): void {
    this.mode = mode;
    this.dateKey = getUtcDateKey();
    this.rng =
      mode === "daily"
        ? createSeededRng(`aura-relay-v1-${this.dateKey}`)
        : createSeededRng(Date.now() ^ Math.floor(Math.random() * 1e9));

    this.status = startImmediately ? "playing" : "ready";
    this.idCounter = 0;
    this.nodes = [];
    this.routes = [];
    this.packets = [];
    this.ripples = [];

    this.score = 0;
    this.resolved = 0;
    this.breaches = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.shift = 1;
    this.boostCharges = 1;
    this.boostProgress = 0;
    this.elapsedSeconds = 0;
    this.hasConnectedOnce = false;
    this.surgeBanner = null;
    this.surgeBannerTimer = 0;
    this.breachLog = [];

    this.draggingNodeId = null;
    this.selectedNodeId = null;
    this.draggingBoost = false;
    this.hoveredHubId = null;
    this.hoveredNodeId = null;
    this.hoveredRouteId = null;

    // Seed slight layout variance per daily seed while staying balanced
    const jitter = () => (this.rng() - 0.5) * 0.06;

    this.hubs = [
      {
        id: "hub-cx",
        code: "CX-1",
        city: "Care Desk",
        shape: "circle",
        nx: clamp(0.22 + jitter(), 0.14, 0.3),
        ny: clamp(0.32 + jitter(), 0.22, 0.42),
        maxRoutes: 3,
        unlockedAtShift: 1,
        unlocked: true,
        boostRemaining: 0,
        pulseScale: 1,
        resolvedCount: 0,
      },
      {
        id: "hub-tech",
        code: "TECH",
        city: "Tier-2 Ops",
        shape: "square",
        nx: clamp(0.78 + jitter(), 0.7, 0.86),
        ny: clamp(0.68 + jitter(), 0.58, 0.78),
        maxRoutes: 3,
        unlockedAtShift: 1,
        unlocked: true,
        boostRemaining: 0,
        pulseScale: 1,
        resolvedCount: 0,
      },
      {
        id: "hub-fin",
        code: "ACCT",
        city: "Finance",
        shape: "triangle",
        nx: clamp(0.76 + jitter(), 0.68, 0.86),
        ny: clamp(0.28 + jitter(), 0.2, 0.38),
        maxRoutes: 3,
        unlockedAtShift: 2,
        unlocked: false,
        boostRemaining: 0,
        pulseScale: 1,
        resolvedCount: 0,
      },
      {
        id: "hub-vip",
        code: "VIP",
        city: "Escalations",
        shape: "diamond",
        nx: clamp(0.24 + jitter(), 0.14, 0.32),
        ny: clamp(0.72 + jitter(), 0.62, 0.8),
        maxRoutes: 3,
        unlockedAtShift: 3,
        unlocked: false,
        boostRemaining: 0,
        pulseScale: 1,
        resolvedCount: 0,
      },
    ];

    this.spawnTimer = 0.4;
    this.surgeTimer = 26;

    // Seed 2 welcoming starter nodes so the board is alive immediately
    this.spawnNode("circle", 0.52, 0.34, 3);
    this.spawnNode("square", 0.48, 0.66, 3);

    this.emitHud();
  }

  public start(): void {
    if (this.status === "ready") {
      this.status = "playing";
      soundEngine.playShiftChime();
      this.emitHud();
    } else if (this.status === "paused") {
      this.status = "playing";
      soundEngine.playHoverTick(560);
      this.emitHud();
    }
  }

  public togglePause(): void {
    if (this.status === "playing") {
      this.status = "paused";
      soundEngine.playHoverTick(380);
      this.emitHud();
    } else if (this.status === "paused") {
      this.status = "playing";
      soundEngine.playHoverTick(560);
      this.emitHud();
    }
  }

  public getHudSnapshot(): RelayHudSnapshot {
    const totalAttempts = this.resolved + this.breaches;
    const slaPct =
      totalAttempts === 0
        ? 100
        : Number(((this.resolved / totalAttempts) * 100).toFixed(1));
    return {
      status: this.status,
      mode: this.mode,
      dateKey: this.dateKey,
      score: this.score,
      resolved: this.resolved,
      breaches: this.breaches,
      maxBreaches: MAX_BREACHES,
      slaPct,
      streak: this.streak,
      bestStreak: this.bestStreak,
      shift: this.shift,
      boostCharges: this.boostCharges,
      surgeBanner: this.surgeBanner,
      elapsedSeconds: Math.floor(this.elapsedSeconds),
      hasConnectedOnce: this.hasConnectedOnce,
      grade: computeRelayGrade(this.resolved, slaPct),
      breachLog: [...this.breachLog],
    };
  }

  private emitHud(): void {
    this.onHudChange?.(this.getHudSnapshot());
  }

  private nextId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}-${this.idCounter}`;
  }

  public getHubActiveRouteCount(hubId: string): number {
    return this.routes.filter((r) => r.hubId === hubId).length;
  }

  public getNodeRoute(nodeId: string): RelayRoute | undefined {
    return this.routes.find((r) => r.nodeId === nodeId);
  }

  public canConnect(node: RelayNode, hub: RelayHub): boolean {
    if (!hub.unlocked) return false;
    // Boosted MNL or matching shape can accept the node
    const shapeMatches =
      hub.shape === node.shape || (hub.boostRemaining > 0 && hub.id === "hub-mnl");
    if (!shapeMatches) return false;
    // Check existing route
    const existing = this.routes.find(
      (r) => r.nodeId === node.id && r.hubId === hub.id
    );
    if (existing) return false;
    // Check hub capacity
    return this.getHubActiveRouteCount(hub.id) < hub.maxRoutes;
  }

  public connectNodeToHub(
    nodeId: string,
    hubId: string,
    rect: PlayfieldRect
  ): boolean {
    const node = this.nodes.find((n) => n.id === nodeId);
    const hub = this.hubs.find((h) => h.id === hubId);
    if (!node || !hub) return false;
    if (!this.canConnect(node, hub)) return false;

    // Remove any previous route from this node
    this.routes = this.routes.filter((r) => r.nodeId !== nodeId);

    this.routes.push({
      id: this.nextId("route"),
      nodeId: node.id,
      hubId: hub.id,
      snapAnim: 0,
    });

    hub.pulseScale = 1.18;
    const hPos = this.toPixel(hub.nx, hub.ny, rect);
    this.ripples.push({
      x: hPos.x,
      y: hPos.y,
      radius: 20,
      maxRadius: 56,
      alpha: 0.65,
      color: "accent",
    });

    this.hasConnectedOnce = true;
    soundEngine.playRouteSnap();
    this.emitHud();
    return true;
  }

  public disconnectRoute(routeId: string): boolean {
    const idx = this.routes.findIndex((r) => r.id === routeId);
    if (idx === -1) return false;
    this.routes.splice(idx, 1);
    soundEngine.playRouteDisconnect();
    this.emitHud();
    return true;
  }

  public deployFlexBoost(hubId: string, rect: PlayfieldRect): boolean {
    if (this.boostCharges <= 0 || this.status !== "playing") return false;
    const hub = this.hubs.find((h) => h.id === hubId && h.unlocked);
    if (!hub) return false;

    this.boostCharges -= 1;
    hub.boostRemaining = 12;
    hub.pulseScale = 1.28;

    const pos = this.toPixel(hub.nx, hub.ny, rect);
    this.ripples.push({
      x: pos.x,
      y: pos.y,
      radius: 24,
      maxRadius: 110,
      alpha: 0.85,
      color: "accent",
    });

    // Also ease SLA pressure on all nodes connected to this hub
    for (const r of this.routes) {
      if (r.hubId === hub.id) {
        const node = this.nodes.find((n) => n.id === r.nodeId);
        if (node) {
          node.slaTimer = Math.max(0, node.slaTimer * 0.45);
        }
      }
    }

    this.showBanner(`FLEX TEAM DEPLOYED · ${hub.code} HUB (2× SPEED · 12S)`);
    soundEngine.playShiftChime();
    this.emitHud();
    return true;
  }

  /** Activate Flex Boost on the most pressured unlocked hub via button/shortcut */
  public deployFlexBoostAuto(rect: PlayfieldRect): boolean {
    if (this.boostCharges <= 0 || this.status !== "playing") return false;
    const unlocked = this.hubs.filter((h) => h.unlocked);
    if (!unlocked.length) return false;

    // Pick hub with highest connected SLA pressure (or highest route count)
    let bestHub = unlocked[0]!;
    let bestWeight = -1;
    for (const h of unlocked) {
      let weight = this.getHubActiveRouteCount(h.id) * 0.4;
      for (const n of this.nodes) {
        if (n.shape === h.shape) {
          weight += n.slaTimer / n.slaDuration;
        }
      }
      if (weight > bestWeight) {
        bestWeight = weight;
        bestHub = h;
      }
    }
    return this.deployFlexBoost(bestHub.id, rect);
  }

  private showBanner(msg: string): void {
    this.surgeBanner = msg;
    this.surgeBannerTimer = 3.2;
  }

  private spawnNode(
    forcedShape?: SignalShape,
    forcedNx?: number,
    forcedNy?: number,
    forcedQueue?: number
  ): void {
    if (this.nodes.length >= 10) return;

    const unlockedShapes = this.hubs
      .filter((h) => h.unlocked)
      .map((h) => h.shape);
    const shape: SignalShape =
      forcedShape ??
      unlockedShapes[Math.floor(this.rng() * unlockedShapes.length)] ??
      "circle";

    const isVip = shape === "diamond";

    let nx = forcedNx ?? 0.5;
    let ny = forcedNy ?? 0.5;

    if (forcedNx === undefined || forcedNy === undefined) {
      let found = false;
      for (let attempt = 0; attempt < 36; attempt++) {
        const cx = 0.1 + this.rng() * 0.8;
        const cy = 0.12 + this.rng() * 0.76;

        let clear = true;
        for (const h of this.hubs) {
          if (dist(cx, cy, h.nx, h.ny) < 0.17) {
            clear = false;
            break;
          }
        }
        if (!clear) continue;

        for (const n of this.nodes) {
          if (dist(cx, cy, n.nx, n.ny) < 0.14) {
            clear = false;
            break;
          }
        }
        if (clear) {
          nx = cx;
          ny = cy;
          found = true;
          break;
        }
      }
      if (!found) return;
    }

    const baseQueue =
      forcedQueue ??
      Math.min(5, 2 + Math.floor(this.rng() * (2 + Math.min(2, this.shift - 1))));

    const baseSla = isVip
      ? Math.max(11, 15.5 - this.shift * 0.45)
      : Math.max(14, 21 - this.shift * 0.6);

    this.nodes.push({
      id: this.nextId("node"),
      shape,
      nx,
      ny,
      queue: baseQueue,
      maxQueue: baseQueue,
      slaTimer: 0,
      slaDuration: baseSla,
      isVip,
      spawnAnim: 0,
      dispatchCooldown: 0.25,
      inFlight: 0,
    });
  }

  private checkShiftProgression(rect: PlayfieldRect): void {
    const targetShift =
      this.resolved >= 60
        ? 4 + Math.floor((this.resolved - 60) / 30)
        : this.resolved >= 28
          ? 3
          : this.resolved >= 12
            ? 2
            : 1;

    if (targetShift > this.shift) {
      this.shift = targetShift;
      for (const h of this.hubs) {
        if (!h.unlocked && h.unlockedAtShift <= this.shift) {
          h.unlocked = true;
          h.pulseScale = 1.3;
          const pos = this.toPixel(h.nx, h.ny, rect);
          this.ripples.push({
            x: pos.x,
            y: pos.y,
            radius: 16,
            maxRadius: 95,
            alpha: 0.8,
            color: "accent",
          });
          this.showBanner(`SHIFT ${this.shift} · ${h.code} (${h.city.toUpperCase()}) HUB ONLINE`);
        }
      }
      if (!this.surgeBanner) {
        this.showBanner(`SHIFT ${this.shift} · GLOBAL TRAFFIC ACCELERATING`);
      }
      soundEngine.playShiftChime();
      this.emitHud();
    }
  }

  public update(dtRaw: number, width: number, height: number): void {
    const dt = Math.min(dtRaw, 0.05);
    const rect = this.getPlayfieldRect(width, height);

    // Always animate ripples & hub spring recovery
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i]!;
      rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 6.5);
      rp.alpha -= dt * 1.35;
      if (rp.alpha <= 0.02) this.ripples.splice(i, 1);
    }

    for (const h of this.hubs) {
      h.pulseScale += (1 - h.pulseScale) * Math.min(1, dt * 9);
    }

    if (this.status !== "playing") return;

    this.elapsedSeconds += dt;
    let hudDirty = false;

    if (this.surgeBannerTimer > 0) {
      this.surgeBannerTimer -= dt;
      if (this.surgeBannerTimer <= 0) {
        this.surgeBanner = null;
        hudDirty = true;
      }
    }

    // Update hub boosts
    for (const h of this.hubs) {
      if (h.boostRemaining > 0) {
        h.boostRemaining = Math.max(0, h.boostRemaining - dt);
      }
    }

    // Spawn cadence scales smoothly with shift level
    const spawnInterval = Math.max(1.55, 4.1 - this.shift * 0.36);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnNode();
      this.spawnTimer = spawnInterval * (0.82 + this.rng() * 0.36);
    }

    // Periodic surge waves after Shift 2
    if (this.shift >= 2) {
      this.surgeTimer -= dt;
      if (this.surgeTimer <= 0) {
        this.surgeTimer = Math.max(18, 30 - this.shift * 1.5);
        this.spawnNode();
        this.spawnNode();
        this.showBanner("PEAK SURGE WAVE · MULTI-CHANNEL SPIKE");
        soundEngine.playShiftChime();
        hudDirty = true;
      }
    }

    // Route snap animation
    for (const r of this.routes) {
      if (r.snapAnim < 1) r.snapAnim = Math.min(1, r.snapAnim + dt * 6.5);
    }

    // Update nodes: SLA pressure & packet dispatch
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i]!;
      if (node.spawnAnim < 1) {
        node.spawnAnim = Math.min(1, node.spawnAnim + dt * 5.2);
      }

      const route = this.getNodeRoute(node.id);
      if (route) {
        const hub = this.hubs.find((h) => h.id === route.hubId);
        const speedMult = hub && hub.boostRemaining > 0 ? 2.15 : 1.0;

        // Connected nodes recover SLA pressure slowly while draining
        node.slaTimer = Math.max(0, node.slaTimer - dt * 0.55 * speedMult);

        // Dispatch packets from queue
        if (node.queue > 0) {
          node.dispatchCooldown -= dt * speedMult;
          if (node.dispatchCooldown <= 0) {
            node.queue -= 1;
            node.inFlight += 1;
            const loadPenalty = hub ? 1 + (this.getHubActiveRouteCount(hub.id) - 1) * 0.14 : 1;
            node.dispatchCooldown = 0.72 * loadPenalty;
            this.packets.push({
              id: this.nextId("pkt"),
              routeId: route.id,
              nodeId: node.id,
              hubId: route.hubId,
              shape: node.shape,
              isVip: node.isVip,
              progress: 0,
              speed: (0.78 + this.shift * 0.03) * speedMult,
            });
          }
        }
      } else {
        // Unrouted node accumulates SLA pressure
        node.slaTimer += dt;
        if (node.slaTimer >= node.slaDuration) {
          // SLA Breach!
          this.breaches += 1;
          this.streak = 0;
          this.breachLog.push(false);
          const pos = this.toPixel(node.nx, node.ny, rect);
          this.ripples.push({
            x: pos.x,
            y: pos.y,
            radius: 14,
            maxRadius: 72,
            alpha: 0.9,
            color: "coral",
          });
          soundEngine.playBreach();
          this.nodes.splice(i, 1);
          hudDirty = true;

          if (this.breaches >= MAX_BREACHES) {
            this.status = "gameover";
            this.draggingNodeId = null;
            this.selectedNodeId = null;
            this.emitHud();
            return;
          }
        }
      }
    }

    // Update in-flight packets
    for (let i = this.packets.length - 1; i >= 0; i--) {
      const pkt = this.packets[i]!;
      pkt.progress += dt * pkt.speed;
      if (pkt.progress >= 1) {
        this.packets.splice(i, 1);
        const hub = this.hubs.find((h) => h.id === pkt.hubId);
        const node = this.nodes.find((n) => n.id === pkt.nodeId);

        this.resolved += 1;
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const streakBonus = Math.min(3, 1 + Math.floor(this.streak / 12) * 0.5);
        const pts = Math.round((pkt.isVip ? 20 : 10) * streakBonus);
        this.score += pts;

        if (this.resolved % 5 === 0) {
          this.breachLog.push(true);
        }

        // Flex team charge every 22 resolved signals (max 3 banked)
        this.boostProgress += 1;
        if (this.boostProgress >= 22) {
          this.boostProgress = 0;
          if (this.boostCharges < 3) {
            this.boostCharges += 1;
            this.showBanner("FLEX TEAM CHARGE EARNED · PRESS SPACE OR CLICK BOOST");
          }
        }

        if (hub) {
          hub.resolvedCount += 1;
          hub.pulseScale = 1.13;
          const hPos = this.toPixel(hub.nx, hub.ny, rect);
          this.ripples.push({
            x: hPos.x,
            y: hPos.y,
            radius: 18,
            maxRadius: pkt.isVip ? 62 : 44,
            alpha: 0.55,
            color: "accent",
          });
        }

        soundEngine.playSignalResolved(this.streak, pkt.isVip);

        // If origin node finished draining all queued & in-flight packets, gracefully complete it
        if (node) {
          node.inFlight = Math.max(0, node.inFlight - 1);
          if (node.queue <= 0 && node.inFlight <= 0) {
            const nPos = this.toPixel(node.nx, node.ny, rect);
            this.ripples.push({
              x: nPos.x,
              y: nPos.y,
              radius: 10,
              maxRadius: 48,
              alpha: 0.55,
              color: "ink",
            });
            this.routes = this.routes.filter((r) => r.nodeId !== node.id);
            this.nodes = this.nodes.filter((n) => n.id !== node.id);
            if (this.draggingNodeId === node.id) this.draggingNodeId = null;
            if (this.selectedNodeId === node.id) this.selectedNodeId = null;
          }
        }

        this.checkShiftProgression(rect);
        hudDirty = true;
      }
    }

    // Ensure board never goes completely empty during active shift
    if (this.nodes.length === 0 && this.packets.length === 0) {
      this.spawnNode();
      this.spawnTimer = 1.4;
    }

    if (hudDirty) {
      this.emitHud();
    }
  }

  // ── Pointer & Touch Interaction ───────────────────────────────────

  public handlePointerDown(
    x: number,
    y: number,
    width: number,
    height: number,
    isTouch: boolean
  ): void {
    this.pointerX = x;
    this.pointerY = y;
    soundEngine.unlock();

    if (this.status !== "playing") return;
    const rect = this.getPlayfieldRect(width, height);
    const hitPad = isTouch ? 16 : 6;

    // 1. Hit-test origin nodes first
    for (const node of this.nodes) {
      const pos = this.toPixel(node.nx, node.ny, rect);
      if (dist(x, y, pos.x, pos.y) <= 24 + hitPad) {
        this.draggingNodeId = node.id;
        this.selectedNodeId = node.id;
        soundEngine.playHoverTick(520);
        return;
      }
    }

    // 2. Hit-test hubs (if a node was selected by tap, connect it! Or if boost is active, apply boost)
    for (const hub of this.hubs) {
      if (!hub.unlocked) continue;
      const pos = this.toPixel(hub.nx, hub.ny, rect);
      if (dist(x, y, pos.x, pos.y) <= 30 + hitPad) {
        if (this.selectedNodeId) {
          const ok = this.connectNodeToHub(this.selectedNodeId, hub.id, rect);
          if (ok) {
            this.selectedNodeId = null;
            return;
          }
        }
        // Double/direct hub tap while boost armed? Handled via button or dragging boost
        return;
      }
    }

    // 3. Hit-test existing route curves to disconnect cleanly
    for (const r of this.routes) {
      const node = this.nodes.find((n) => n.id === r.nodeId);
      const hub = this.hubs.find((h) => h.id === r.hubId);
      if (!node || !hub) continue;
      const a = this.toPixel(node.nx, node.ny, rect);
      const b = this.toPixel(hub.nx, hub.ny, rect);
      const cp = getRouteControlPoint(a.x, a.y, b.x, b.y);
      if (distanceToQuadBezier(x, y, a.x, a.y, cp.x, cp.y, b.x, b.y) <= 13 + hitPad * 0.5) {
        this.disconnectRoute(r.id);
        this.selectedNodeId = null;
        return;
      }
    }

    this.selectedNodeId = null;
  }

  public handlePointerMove(
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    this.pointerX = x;
    this.pointerY = y;
    const rect = this.getPlayfieldRect(width, height);

    let nextHub: string | null = null;
    for (const hub of this.hubs) {
      if (!hub.unlocked) continue;
      const pos = this.toPixel(hub.nx, hub.ny, rect);
      if (dist(x, y, pos.x, pos.y) <= 44) {
        nextHub = hub.id;
        break;
      }
    }
    this.hoveredHubId = nextHub;

    let nextNode: string | null = null;
    for (const node of this.nodes) {
      const pos = this.toPixel(node.nx, node.ny, rect);
      if (dist(x, y, pos.x, pos.y) <= 28) {
        nextNode = node.id;
        break;
      }
    }
    this.hoveredNodeId = nextNode;

    let nextRoute: string | null = null;
    if (!this.draggingNodeId && !nextHub && !nextNode) {
      for (const r of this.routes) {
        const node = this.nodes.find((n) => n.id === r.nodeId);
        const hub = this.hubs.find((h) => h.id === r.hubId);
        if (!node || !hub) continue;
        const a = this.toPixel(node.nx, node.ny, rect);
        const b = this.toPixel(hub.nx, hub.ny, rect);
        const cp = getRouteControlPoint(a.x, a.y, b.x, b.y);
        if (distanceToQuadBezier(x, y, a.x, a.y, cp.x, cp.y, b.x, b.y) <= 12) {
          nextRoute = r.id;
          break;
        }
      }
    }
    this.hoveredRouteId = nextRoute;
  }

  public handlePointerUp(
    x: number,
    y: number,
    width: number,
    height: number,
    isTouch: boolean
  ): void {
    this.pointerX = x;
    this.pointerY = y;

    if (!this.draggingNodeId) return;
    const nodeId = this.draggingNodeId;
    this.draggingNodeId = null;

    if (this.status !== "playing") return;
    const rect = this.getPlayfieldRect(width, height);
    const snapRadius = isTouch ? 58 : 48;

    const node = this.nodes.find((n) => n.id === nodeId);
    if (!node) return;

    // Magnetic snap to closest compatible hub within radius
    let closestHub: RelayHub | null = null;
    let closestDist = snapRadius;
    for (const hub of this.hubs) {
      if (!hub.unlocked) continue;
      const pos = this.toPixel(hub.nx, hub.ny, rect);
      const d = dist(x, y, pos.x, pos.y);
      if (d <= closestDist && this.canConnect(node, hub)) {
        closestDist = d;
        closestHub = hub;
      }
    }

    if (closestHub) {
      this.connectNodeToHub(nodeId, closestHub.id, rect);
      this.selectedNodeId = null;
    }
  }
}
