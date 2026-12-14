import {
  type StudioTheme,
  drawSignalGlyph,
  getRouteControlPoint,
  getStudioPalette,
  quadPoint,
} from "../../engine/canvas-utils";
import type { RelayEngine } from "./relay-engine";

export function renderRelayCanvas(
  ctx: CanvasRenderingContext2D,
  engine: RelayEngine,
  width: number,
  height: number,
  theme: StudioTheme,
  timeSec: number
): void {
  const palette = getStudioPalette(theme);
  const rect = engine.getPlayfieldRect(width, height);

  // 1. Clean Matte Studio Background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Swiss Architectural Halftone Dot Matrix Grid (28px cadence)
  const gap = 28;
  const offsetX = (width % gap) * 0.5;
  const offsetY = (height % gap) * 0.5;
  ctx.fillStyle = palette.gridDot;
  for (let gx = offsetX; gx < width; gx += gap) {
    for (let gy = offsetY; gy < height; gy += gap) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle architectural drafting crosshairs in playfield corners
  ctx.strokeStyle = palette.gridLine;
  ctx.lineWidth = 1;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

  // Subtle watermarked coordinate ticks
  ctx.fillStyle = palette.inkSubtle;
  ctx.font = '500 10px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "left";
  ctx.fillText("AURA // RELAY SWITCHBOARD", rect.x + 12, rect.y + 18);
  ctx.textAlign = "right";
  ctx.fillText(
    engine.mode === "daily" ? `DAILY ${engine.dateKey}` : "ENDLESS SHIFT",
    rect.x + rect.w - 12,
    rect.y + 18
  );

  // 3. Expanding Event Ripples
  for (const rp of engine.ripples) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
    const strokeCol =
      rp.color === "accent"
        ? palette.accent
        : rp.color === "coral"
          ? palette.coral
          : rp.color === "amber"
            ? palette.amber
            : palette.ink;
    ctx.strokeStyle = strokeCol;
    ctx.globalAlpha = Math.max(0, rp.alpha);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // 4. First-Run Whisper Guide (Only before first connection is made)
  if (engine.status === "playing" && !engine.hasConnectedOnce && engine.nodes.length > 0) {
    const firstNode = engine.nodes[0]!;
    const matchingHub = engine.hubs.find(
      (h) => h.unlocked && h.shape === firstNode.shape
    );
    if (matchingHub) {
      const a = engine.toPixel(firstNode.nx, firstNode.ny, rect);
      const b = engine.toPixel(matchingHub.nx, matchingHub.ny, rect);
      const cp = getRouteControlPoint(a.x, a.y, b.x, b.y);
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = -timeSec * 24;
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cp.x, cp.y, b.x, b.y);
      ctx.stroke();

      const mid = quadPoint(a.x, a.y, cp.x, cp.y, b.x, b.y, 0.5);
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = palette.accent;
      ctx.font = '600 10px "Geist Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.fillText("DRAG TO MATCHING HUB", mid.x, mid.y - 12);
      ctx.restore();
    }
  }

  // 5. Active Connected Routes
  for (const route of engine.routes) {
    const node = engine.nodes.find((n) => n.id === route.nodeId);
    const hub = engine.hubs.find((h) => h.id === route.hubId);
    if (!node || !hub) continue;

    const a = engine.toPixel(node.nx, node.ny, rect);
    const b = engine.toPixel(hub.nx, hub.ny, rect);
    const cp = getRouteControlPoint(a.x, a.y, b.x, b.y);
    const isHovered = engine.hoveredRouteId === route.id;
    const isBoosted = hub.boostRemaining > 0;

    ctx.save();
    // Subtle outer track
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(cp.x, cp.y, b.x, b.y);
    ctx.strokeStyle = isHovered
      ? palette.coral
      : isBoosted
        ? palette.accent
        : palette.routeActive;
    ctx.globalAlpha = isHovered ? 0.85 : isBoosted ? 0.95 : 0.72;
    ctx.lineWidth = isHovered ? 3.2 : isBoosted ? 3.0 : 2.2;
    ctx.lineCap = "round";
    ctx.stroke();

    // Soft dashed flow accent along boosted routes
    if (isBoosted) {
      ctx.setLineDash([4, 10]);
      ctx.lineDashOffset = -timeSec * 44;
      ctx.strokeStyle = palette.surface;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Live Drag Guide Curve (Elastic line following pointer)
  if (engine.draggingNodeId) {
    const node = engine.nodes.find((n) => n.id === engine.draggingNodeId);
    if (node) {
      const a = engine.toPixel(node.nx, node.ny, rect);
      let bx = engine.pointerX;
      let by = engine.pointerY;
      let validSnap = false;

      if (engine.hoveredHubId) {
        const h = engine.hubs.find((hub) => hub.id === engine.hoveredHubId);
        if (h && engine.canConnect(node, h)) {
          const hPos = engine.toPixel(h.nx, h.ny, rect);
          bx = hPos.x;
          by = hPos.y;
          validSnap = true;
        }
      }

      const cp = getRouteControlPoint(a.x, a.y, bx, by);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(cp.x, cp.y, bx, by);
      ctx.strokeStyle = validSnap ? palette.accent : palette.inkMuted;
      ctx.lineWidth = validSnap ? 2.8 : 1.8;
      if (!validSnap) ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 7. In-Flight Signal Packets gliding smoothly along routes
  for (const pkt of engine.packets) {
    const node = engine.nodes.find((n) => n.id === pkt.nodeId);
    const hub = engine.hubs.find((h) => h.id === pkt.hubId);
    if (!node || !hub) continue;
    const a = engine.toPixel(node.nx, node.ny, rect);
    const b = engine.toPixel(hub.nx, hub.ny, rect);
    const cp = getRouteControlPoint(a.x, a.y, b.x, b.y);
    const pos = quadPoint(a.x, a.y, cp.x, cp.y, b.x, b.y, pkt.progress);

    // Subtle trail dot behind packet
    const trailPos = quadPoint(
      a.x,
      a.y,
      cp.x,
      cp.y,
      b.x,
      b.y,
      Math.max(0, pkt.progress - 0.045)
    );
    ctx.save();
    ctx.beginPath();
    ctx.arc(trailPos.x, trailPos.y, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = palette.accentSoft;
    ctx.fill();

    drawSignalGlyph(ctx, pkt.shape, pos.x, pos.y, pkt.isVip ? 6.2 : 5.2, {
      fill: palette.accent,
      stroke: palette.surface,
      lineWidth: 1.4,
    });
    ctx.restore();
  }

  // 8. Global Specialist Hubs
  const draggingNode = engine.draggingNodeId
    ? engine.nodes.find((n) => n.id === engine.draggingNodeId)
    : engine.selectedNodeId
      ? engine.nodes.find((n) => n.id === engine.selectedNodeId)
      : null;

  for (const hub of engine.hubs) {
    if (!hub.unlocked) continue;
    const pos = engine.toPixel(hub.nx, hub.ny, rect);
    const activeRoutes = engine.getHubActiveRouteCount(hub.id);
    const isBoosted = hub.boostRemaining > 0;
    const isTargetable = draggingNode ? engine.canConnect(draggingNode, hub) : false;
    const isHovered = engine.hoveredHubId === hub.id;
    const r = 27 * hub.pulseScale;

    ctx.save();

    // Compatible hub highlight halo while dragging
    if (isTargetable) {
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 6);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r + 8 + pulse * 4, 0, Math.PI * 2);
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = isHovered ? 0.9 : 0.48;
      ctx.lineWidth = isHovered ? 2.2 : 1.4;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    // Flex Boost progress ring
    if (isBoosted) {
      const frac = hub.boostRemaining / 12;
      ctx.beginPath();
      ctx.arc(
        pos.x,
        pos.y,
        r + 6,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * frac
      );
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // Architectural Hub Disc
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fillStyle = palette.hubFill;
    ctx.fill();
    ctx.lineWidth = isBoosted || isHovered ? 2.2 : 1.6;
    ctx.strokeStyle =
      isBoosted || (isTargetable && isHovered) ? palette.accent : palette.ink;
    ctx.stroke();

    // Inner Matching Signal Emblem
    drawSignalGlyph(ctx, hub.shape, pos.x, pos.y, 10, {
      fill: isBoosted ? palette.accent : palette.ink,
    });

    // Hub Code & Capacity Pips below
    ctx.fillStyle = palette.ink;
    ctx.font = '700 10px "Geist Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.fillText(hub.code, pos.x, pos.y + r + 16);

    // 3 Route Capacity Pips
    const pipGap = 8;
    const pipStartX = pos.x - ((hub.maxRoutes - 1) * pipGap) / 2;
    const pipY = pos.y + r + 24;
    for (let i = 0; i < hub.maxRoutes; i++) {
      ctx.beginPath();
      ctx.arc(pipStartX + i * pipGap, pipY, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = i < activeRoutes ? palette.accent : palette.inkSubtle;
      ctx.fill();
    }

    ctx.restore();
  }

  // 9. Origin Signal Nodes
  for (const node of engine.nodes) {
    const pos = engine.toPixel(node.nx, node.ny, rect);
    const scale = 0.4 + 0.6 * node.spawnAnim;
    const r = 18 * scale;
    const isConnected = Boolean(engine.getNodeRoute(node.id));
    const isSelected =
      engine.selectedNodeId === node.id || engine.draggingNodeId === node.id;
    const isHovered = engine.hoveredNodeId === node.id;
    const slaRatio = Math.min(1, node.slaTimer / node.slaDuration);

    const slaColor =
      slaRatio >= 0.78
        ? palette.coral
        : slaRatio >= 0.52
          ? palette.amber
          : isConnected
            ? palette.accent
            : palette.inkMuted;

    ctx.save();

    // Subtle urgent pulse if SLA > 78% and unrouted
    if (!isConnected && slaRatio >= 0.75) {
      const warnPulse = 0.5 + 0.5 * Math.sin(timeSec * 12);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r + 6 + warnPulse * 5, 0, Math.PI * 2);
      ctx.strokeStyle = palette.coral;
      ctx.globalAlpha = 0.25 + warnPulse * 0.35;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Selection ring
    if (isSelected || isHovered) {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Node Base Circle
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fillStyle = palette.nodeFill;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isConnected ? palette.accent : palette.hubBorder;
    ctx.stroke();

    // Concentric SLA Progress Arc
    if (slaRatio > 0.01) {
      ctx.beginPath();
      ctx.arc(
        pos.x,
        pos.y,
        r + 2.5,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * slaRatio
      );
      ctx.strokeStyle = slaColor;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // Geometric Signal Shape inside node
    drawSignalGlyph(ctx, node.shape, pos.x, pos.y, 7.2 * scale, {
      fill: isConnected ? palette.accent : undefined,
      stroke: isConnected ? palette.accent : palette.ink,
      lineWidth: 1.8,
    });

    // Queue indicator pips under node
    const totalPips = Math.max(node.queue, 0);
    if (totalPips > 0) {
      const pGap = 6.5;
      const startX = pos.x - ((totalPips - 1) * pGap) / 2;
      const py = pos.y + r + 10;
      for (let i = 0; i < totalPips; i++) {
        ctx.beginPath();
        ctx.arc(startX + i * pGap, py, 2.0, 0, Math.PI * 2);
        ctx.fillStyle = node.isVip ? palette.accent : palette.inkMuted;
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
