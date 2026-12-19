import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { GameDifficulty, LearnGameId, LearnGameMeta } from '../../types/learn';

export interface GameWheel3DProps {
  games: LearnGameMeta[];
  highlights: Record<LearnGameId, string[]>;
  activeGameId: LearnGameId;
  onSelectGame: (gameId: LearnGameId) => void;
  isDark?: boolean;
}

const DIFFICULTY_BADGE_COLORS: Record<
  GameDifficulty,
  { bg: string; text: string; label: string }
> = {
  easy: { bg: '#c7e9c0', text: '#006d2c', label: 'EASY' },
  medium: { bg: '#fef3c7', text: '#b45309', label: 'MEDIUM' },
  hard: { bg: '#ffe4e6', text: '#be123c', label: 'HARD' },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function createCardTexture(
  game: LearnGameMeta,
  bullets: string[],
  index: number,
  isActive: boolean,
  isDark: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 864;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Card Background
    drawRoundedRect(ctx, 16, 16, w - 32, h - 32, 48);
    ctx.fillStyle = isActive
      ? isDark
        ? '#143b24'
        : '#ffffff'
      : isDark
        ? '#12301f'
        : '#f7fcf5';
    ctx.fill();

    // Card Border
    ctx.lineWidth = isActive ? 12 : 6;
    ctx.strokeStyle = isActive
      ? '#FFB020'
      : isDark
        ? '#1c4a2f'
        : '#a1d99b';
    ctx.stroke();

    // Top Accent Header Band
    drawRoundedRect(ctx, 38, 38, w - 76, 128, 30);
    ctx.fillStyle = isActive
      ? '#1f8040'
      : isDark
        ? '#1a4a2e'
        : '#e5f5e0';
    ctx.fill();

    // Game Index (01..13)
    const numLabel = String(index + 1).padStart(2, '0');
    ctx.font = '900 38px Nunito, system-ui, sans-serif';
    ctx.fillStyle = isActive ? '#FFB020' : isDark ? '#a1d99b' : '#1f8040';
    ctx.textAlign = 'left';
    ctx.fillText(numLabel, 68, 115);

    // Category Tag in Header
    ctx.font = '800 24px Nunito, system-ui, sans-serif';
    ctx.fillStyle = isActive ? '#e5f5e0' : isDark ? '#a1d99b' : '#238b45';
    ctx.fillText(game.category, 146, 111);

    // Difficulty Pill in Header Right
    const diff = DIFFICULTY_BADGE_COLORS[game.defaultDifficulty];
    drawRoundedRect(ctx, w - 210, 74, 146, 56, 28);
    ctx.fillStyle = diff.bg;
    ctx.fill();
    ctx.font = '900 24px Nunito, system-ui, sans-serif';
    ctx.fillStyle = diff.text;
    ctx.textAlign = 'center';
    ctx.fillText(diff.label, w - 137, 111);

    // Game Title
    ctx.font = '900 52px Nunito, system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#e5f5e0' : '#00441b';
    ctx.textAlign = 'left';
    const titleLines = wrapTextLines(ctx, game.title, w - 112, 2);
    titleLines.forEach((line, i) => {
      ctx.fillText(line, 56, 238 + i * 60);
    });

    // Description
    const descStartY = 238 + titleLines.length * 60 + 8;
    ctx.font = '700 25px Nunito, system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#a1d99b' : '#526b5c';
    const descLines = wrapTextLines(ctx, game.description, w - 112, 3);
    descLines.forEach((line, i) => {
      ctx.fillText(line, 56, descStartY + i * 34);
    });

    // Subtle Feature Box containing the 3 checkmark bullets
    const boxY = descStartY + descLines.length * 34 + 22;
    const boxH = h - 146 - boxY;
    drawRoundedRect(ctx, 48, boxY, w - 96, Math.max(boxH, 220), 28);
    ctx.fillStyle = isDark ? '#0d2618' : '#f2fbf0';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isDark ? '#1c4a2f' : '#c7e9c0';
    ctx.stroke();

    // Draw 3 Bullets with green check circle
    let bulletY = boxY + 52;
    for (const bullet of bullets.slice(0, 3)) {
      // Check circle
      ctx.beginPath();
      ctx.arc(88, bulletY - 8, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#1f8040';
      ctx.fill();

      // White checkmark
      ctx.beginPath();
      ctx.moveTo(81, bulletY - 8);
      ctx.lineTo(86, bulletY - 3);
      ctx.lineTo(96, bulletY - 14);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Bullet text (up to 2 lines)
      ctx.font = '800 25px Nunito, system-ui, sans-serif';
      ctx.fillStyle = isDark ? '#e5f5e0' : '#00441b';
      ctx.textAlign = 'left';
      const bLines = wrapTextLines(ctx, bullet, w - 172, 2);
      bLines.forEach((line, li) => {
        ctx.fillText(line, 120, bulletY + li * 31);
      });
      bulletY += bLines.length > 1 ? 82 : 66;
    }

    // Bottom Footer Row: Duration + Free / Coin Price Pill
    ctx.font = '800 28px Nunito, system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#a1d99b' : '#3f6b4f';
    ctx.textAlign = 'left';
    ctx.fillText(`⏱ ${game.durationLabel}`, 56, h - 68);

    const priceLabel = game.isFree ? 'FREE TO PLAY' : `${game.coinPrice} COINS`;
    drawRoundedRect(ctx, w - 274, h - 108, 218, 60, 30);
    ctx.fillStyle = game.isFree
      ? isDark
        ? '#1a4a2e'
        : '#e5f5e0'
      : '#FFB020';
    ctx.fill();

    ctx.font = '900 24px Nunito, system-ui, sans-serif';
    ctx.fillStyle = game.isFree
      ? isDark
        ? '#e5f5e0'
        : '#006d2c'
      : '#00441b';
    ctx.textAlign = 'center';
    ctx.fillText(priceLabel, w - 165, h - 70);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function GameWheel3D({
  games,
  highlights,
  activeGameId,
  onSelectGame,
  isDark = false,
}: GameWheel3DProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelectGame);
  const activeIndex = Math.max(
    0,
    games.findIndex((g) => g.id === activeGameId),
  );
  const targetRotationRef = useRef(-activeIndex * ((Math.PI * 2) / games.length));
  const activeIndexRef = useRef(activeIndex);
  const scrollProgressRef = useRef(1);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start end', 'center center'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const wrapperOpacity = useTransform(smoothScroll, [0, 0.45], [0.1, 1]);
  const wrapperY = useTransform(smoothScroll, [0, 0.85], [52, 0]);

  useMotionValueEvent(smoothScroll, 'change', (latest) => {
    scrollProgressRef.current = Math.min(1, Math.max(0, latest));
  });

  useEffect(() => {
    onSelectRef.current = onSelectGame;
  }, [onSelectGame]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    const step = (Math.PI * 2) / games.length;
    const desired = -activeIndex * step;
    const current = targetRotationRef.current;
    const diff = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
    targetRotationRef.current = current + diff;
  }, [activeIndex, games.length]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 920;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 14.3);
    camera.lookAt(0, -0.02, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight('#ffffff', 1.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 0.85);
    keyLight.position.set(4, 8, 12);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#FFB020', 1.4, 28);
    rimLight.position.set(0, 3, 10);
    scene.add(rimLight);

    // 3D Wheel Group
    const wheelGroup = new THREE.Group();
    wheelGroup.position.y = 0.08;
    scene.add(wheelGroup);

    // Subtle Glowing Ring Track Under the Cards
    const radius = 7.4;
    const ringGeo = new THREE.TorusGeometry(radius, 0.04, 16, 128);
    const ringMat = new THREE.MeshStandardMaterial({
      color: isDark ? '#1f8040' : '#a1d99b',
      emissive: isDark ? '#0f4a28' : '#74c476',
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.25,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = -2.18;
    wheelGroup.add(ringMesh);

    const cardGeo = new THREE.BoxGeometry(3.25, 3.65, 0.12);
    const stepAngle = (Math.PI * 2) / games.length;

    interface CardEntry {
      mesh: THREE.Mesh;
      angle: number;
      gameIndex: number;
      activeTex: THREE.CanvasTexture;
      idleTex: THREE.CanvasTexture;
      sideMat: THREE.MeshStandardMaterial;
      frontMat: THREE.MeshBasicMaterial;
    }

    const cards: CardEntry[] = [];

    games.forEach((game, idx) => {
      const angle = idx * stepAngle;
      const bullets = highlights[game.id] ?? [];
      const activeTex = createCardTexture(game, bullets, idx, true, isDark);
      const idleTex = createCardTexture(game, bullets, idx, false, isDark);

      const sideMat = new THREE.MeshStandardMaterial({
        color: idx === activeIndexRef.current ? '#FFB020' : isDark ? '#1c4a2f' : '#a1d99b',
        roughness: 0.35,
        metalness: 0.2,
      });

      const frontMat = new THREE.MeshBasicMaterial({
        map: idx === activeIndexRef.current ? activeTex : idleTex,
      });

      const backMat = new THREE.MeshStandardMaterial({
        color: isDark ? '#0f4a28' : '#1f8040',
        roughness: 0.5,
        metalness: 0.12,
      });

      const mesh = new THREE.Mesh(cardGeo, [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        frontMat,
        backMat,
      ]);

      mesh.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      mesh.rotation.y = angle;
      mesh.userData = { gameIndex: idx };
      wheelGroup.add(mesh);

      cards.push({
        mesh,
        angle,
        gameIndex: idx,
        activeTex,
        idleTex,
        sideMat,
        frontMat,
      });
    });

    // Interaction state (Drag-to-spin + Raycast Click-to-select)
    let currentRotation = targetRotationRef.current;
    let isDragging = false;
    let pointerDownX = 0;
    let lastPointerX = 0;
    let pointerTravel = 0;
    let velocity = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const domEl = renderer.domElement;
    domEl.style.cursor = 'grab';
    domEl.style.touchAction = 'pan-y';

    const snapToNearest = () => {
      const rawIndex = Math.round(-targetRotationRef.current / stepAngle);
      const wrapped = ((rawIndex % games.length) + games.length) % games.length;
      targetRotationRef.current = -rawIndex * stepAngle;
      if (wrapped !== activeIndexRef.current) {
        activeIndexRef.current = wrapped;
        onSelectRef.current(games[wrapped].id);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerDownX = e.clientX;
      lastPointerX = e.clientX;
      pointerTravel = 0;
      velocity = 0;
      domEl.style.cursor = 'grabbing';
      domEl.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      pointerTravel += Math.abs(dx);
      const deltaAngle = dx * 0.0052;
      targetRotationRef.current += deltaAngle;
      velocity = deltaAngle;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      domEl.style.cursor = 'grab';
      if (domEl.hasPointerCapture(e.pointerId)) {
        domEl.releasePointerCapture(e.pointerId);
      }

      if (pointerTravel < 7 && Math.abs(e.clientX - pointerDownX) < 7) {
        const rect = domEl.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(
          cards.map((c) => c.mesh),
          false,
        );
        if (hits.length > 0) {
          const hitIndex = hits[0].object.userData.gameIndex as number;
          const desired = -hitIndex * stepAngle;
          const diff = Math.atan2(
            Math.sin(desired - targetRotationRef.current),
            Math.cos(desired - targetRotationRef.current),
          );
          targetRotationRef.current += diff;
          activeIndexRef.current = hitIndex;
          onSelectRef.current(games[hitIndex].id);
          return;
        }
      }

      targetRotationRef.current += velocity * 7;
      snapToNearest();
    };

    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointercancel', handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const nextW = container.clientWidth;
      const nextH = container.clientHeight;
      if (nextW > 0 && nextH > 0) {
        camera.aspect = nextW / nextH;
        camera.updateProjectionMatrix();
        renderer.setSize(nextW, nextH);
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastRenderedActive = activeIndexRef.current;
    const clock = new THREE.Clock();

    const animateLoop = () => {
      rafId = window.requestAnimationFrame(animateLoop);
      const t = clock.getElapsedTime();

      // Scroll-linked 3D camera fly-in (far away -> close) + welcoming wheel spin
      const sp = scrollProgressRef.current;
      const easedSp = 1 - Math.pow(1 - sp, 3);
      const targetCamZ = THREE.MathUtils.lerp(24.0, 14.3, easedSp);
      const targetCamY = THREE.MathUtils.lerp(3.6, 0.5, easedSp);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.12);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.12);
      camera.lookAt(0, -0.02, 0);

      const scrollSpinOffset = THREE.MathUtils.lerp(-0.9, 0, easedSp);
      currentRotation += (targetRotationRef.current - currentRotation) * 0.11;
      wheelGroup.rotation.y = currentRotation + scrollSpinOffset;

      const curActive = activeIndexRef.current;
      const activeChanged = curActive !== lastRenderedActive;
      if (activeChanged) {
        lastRenderedActive = curActive;
      }

      for (const card of cards) {
        const isCurrent = card.gameIndex === curActive;

        if (activeChanged) {
          card.frontMat.map = isCurrent ? card.activeTex : card.idleTex;
          card.frontMat.needsUpdate = true;
          card.sideMat.color.set(
            isCurrent ? '#FFB020' : isDark ? '#1c4a2f' : '#a1d99b',
          );
        }

        const targetScale = isCurrent ? 1.09 : 0.92;
        const nextScale = THREE.MathUtils.lerp(card.mesh.scale.x, targetScale, 0.12);
        card.mesh.scale.set(nextScale, nextScale, 1);

        const targetRadius = isCurrent ? radius + 0.35 : radius;
        const nextX = Math.sin(card.angle) * targetRadius;
        const nextZ = Math.cos(card.angle) * targetRadius;
        card.mesh.position.x = THREE.MathUtils.lerp(card.mesh.position.x, nextX, 0.12);
        card.mesh.position.z = THREE.MathUtils.lerp(card.mesh.position.z, nextZ, 0.12);
        card.mesh.position.y = isCurrent ? Math.sin(t * 2.2) * 0.08 + 0.08 : 0;
      }

      renderer.render(scene, camera);
    };

    animateLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointercancel', handlePointerUp);

      cardGeo.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      for (const card of cards) {
        card.activeTex.dispose();
        card.idleTex.dispose();
        card.sideMat.dispose();
        card.frontMat.dispose();
      }
      renderer.dispose();
    };
  }, [games, highlights, isDark]);

  const handleStep = (delta: number) => {
    const nextIdx = (activeIndex + delta + games.length) % games.length;
    onSelectGame(games[nextIdx].id);
  };

  return (
    <motion.div
      ref={wrapperRef}
      style={{ opacity: wrapperOpacity, y: wrapperY }}
      className="space-y-4"
    >
      {/* 3D WebGL Canvas Stage with Non-Overlapping Prev / Next Controls */}
      <div className="mx-auto flex w-full max-w-[1440px] items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Previous game"
          className={[
            'shrink-0 flex h-11 w-11 items-center justify-center rounded-full border shadow-soft transition-all hover:scale-105 active:scale-95',
            isDark
              ? 'bg-[#12301f] border-[#a1d99b] text-[#e5f5e0] hover:bg-[#1a4a2e]'
              : 'bg-white border-green-3 text-green-9 hover:bg-green-2/70',
          ].join(' ')}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={mountRef}
          className="h-[460px] sm:h-[540px] lg:h-[590px] flex-1 min-w-0 select-none"
          aria-label="Interactive 3D spinning carousel of all 13 learning games"
        />

        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Next game"
          className={[
            'shrink-0 flex h-11 w-11 items-center justify-center rounded-full border shadow-soft transition-all hover:scale-105 active:scale-95',
            isDark
              ? 'bg-[#12301f] border-[#a1d99b] text-[#e5f5e0] hover:bg-[#1a4a2e]'
              : 'bg-white border-green-3 text-green-9 hover:bg-green-2/70',
          ].join(' ')}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Dot Indicators */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {games.map((game, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game.id)}
              aria-label={`Select ${game.title}`}
              className={[
                'h-2 rounded-full transition-all duration-300',
                isCurrent
                  ? 'w-6 bg-[#1f8040]'
                  : isDark
                    ? 'w-2 bg-[#1c4a2f] hover:bg-[#a1d99b]'
                    : 'w-2 bg-green-3 hover:bg-green-5',
              ].join(' ')}
            />
          );
        })}
      </div>
    </motion.div>
  );
}
