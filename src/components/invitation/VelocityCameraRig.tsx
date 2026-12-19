'use client';

import { useEffect, type RefObject } from 'react';

interface VelocityCameraRigProps {
    containerRef: RefObject<HTMLDivElement | null>;
    enabled: boolean;
    mode: 'velocity_3d' | 'stage_3d';
}

const CONTENT_SETTLE_FRAMES: Keyframe[] = [
    { transform: 'translate3d(0px, 20px, 0px) scale(0.985)', opacity: 0.72, offset: 0 },
    { transform: 'translate3d(0px, 0px, 0px) scale(1)', opacity: 1, offset: 0.38 },
    { transform: 'translate3d(0px, 0px, 0px) scale(1)', opacity: 1, offset: 0.62 },
    { transform: 'translate3d(0px, -16px, 0px) scale(0.985)', opacity: 0.72, offset: 1 },
];

const VISUAL_3D_PRESETS: Keyframe[][] = [
    [
        { transform: 'perspective(1100px) translate3d(-18px, 14px, -70px) rotateX(10deg) rotateY(-18deg) scale(0.94)', offset: 0 },
        { transform: 'perspective(1100px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) scale(1)', offset: 0.45 },
        { transform: 'perspective(1100px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) scale(1)', offset: 0.55 },
        { transform: 'perspective(1100px) translate3d(18px, -14px, -50px) rotateX(-8deg) rotateY(16deg) scale(0.96)', offset: 1 },
    ],
    [
        { transform: 'perspective(1100px) translate3d(18px, 14px, -70px) rotateX(-10deg) rotateY(18deg) scale(0.94)', offset: 0 },
        { transform: 'perspective(1100px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) scale(1)', offset: 0.45 },
        { transform: 'perspective(1100px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) scale(1)', offset: 0.55 },
        { transform: 'perspective(1100px) translate3d(-18px, -14px, -50px) rotateX(8deg) rotateY(-16deg) scale(0.96)', offset: 1 },
    ],
];

const BG_PARALLAX_FRAMES: Keyframe[] = [
    { transform: 'perspective(1100px) translate3d(0px, -28px, -90px) rotateX(6deg) scale(1.18)', offset: 0 },
    { transform: 'perspective(1100px) translate3d(0px, 0px, -40px) rotateX(0deg) scale(1.1)', offset: 0.5 },
    { transform: 'perspective(1100px) translate3d(0px, 28px, -90px) rotateX(-6deg) scale(1.18)', offset: 1 },
];

export function VelocityCameraRig({ containerRef, enabled, mode }: VelocityCameraRigProps) {
    useEffect(() => {
        const root = containerRef.current;
        if (!enabled || !root) {
            return;
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        if (window.matchMedia('(pointer: coarse)').matches) {
            return;
        }

        const scenes = Array.from(root.querySelectorAll<HTMLElement>('.vel3d-scene'));
        if (scenes.length === 0) {
            return;
        }

        const bound: Array<{
            slide: HTMLElement;
            sceneAnim: Animation;
            bgAnim: Animation | null;
            visualAnims: Animation[];
        }> = [];

        scenes.forEach((scene, idx) => {
            const slide = scene.closest<HTMLElement>('.inv-slide') ?? scene;
            const sceneAnim = scene.animate(CONTENT_SETTLE_FRAMES, {
                duration: 1000,
                fill: 'both',
                easing: 'linear',
            });
            sceneAnim.pause();
            sceneAnim.currentTime = 500;

            const bg = slide.querySelector<HTMLElement>('.vel3d-depth-bg');
            let bgAnim: Animation | null = null;
            if (bg) {
                bgAnim = bg.animate(BG_PARALLAX_FRAMES, {
                    duration: 1000,
                    fill: 'both',
                    easing: 'linear',
                });
                bgAnim.pause();
                bgAnim.currentTime = 500;
            }

            const visuals = Array.from(slide.querySelectorAll<HTMLElement>('.stage3d-deck, .host-photo'));
            const visualAnims = visuals.map((el, vIdx) => {
                const preset = VISUAL_3D_PRESETS[(idx + vIdx) % VISUAL_3D_PRESETS.length];
                const anim = el.animate(preset, {
                    duration: 1000,
                    fill: 'both',
                    easing: 'linear',
                });
                anim.pause();
                anim.currentTime = 500;
                return anim;
            });

            bound.push({ slide, sceneAnim, bgAnim, visualAnims });
        });

        let rafId = 0;
        const readMetrics = () => {
            const selfScroll = root.scrollHeight > root.clientHeight + 4 && window.getComputedStyle(root).overflowY === 'auto';
            const rootRect = root.getBoundingClientRect();
            return {
                selfScroll,
                vh: selfScroll ? rootRect.height || window.innerHeight || 1 : window.innerHeight || 1,
                viewportTop: selfScroll ? rootRect.top : 0,
                scrollTop: selfScroll ? root.scrollTop : window.scrollY,
            };
        };

        let lastScroll = readMetrics().scrollTop;
        let smoothVel = 0;

        const update = () => {
            rafId = 0;
            const { vh, viewportTop, scrollTop } = readMetrics();
            const delta = scrollTop - lastScroll;
            lastScroll = scrollTop;
            smoothVel = smoothVel * 0.78 + delta * 0.22;
            const velKick = mode === 'velocity_3d' ? Math.max(-0.05, Math.min(0.05, smoothVel * 0.0014)) : 0;

            for (const item of bound) {
                const rect = item.slide.getBoundingClientRect();
                const centerOffset = (rect.top + rect.height / 2 - (viewportTop + vh / 2)) / vh;
                const rawProgress = 0.5 - centerOffset * 0.5 + velKick;
                const clamped = Math.max(0, Math.min(1, rawProgress));
                item.sceneAnim.currentTime = clamped * 1000;
                if (item.bgAnim) {
                    item.bgAnim.currentTime = clamped * 1000;
                }
                for (const vAnim of item.visualAnims) {
                    vAnim.currentTime = clamped * 1000;
                }
            }

            if (Math.abs(smoothVel) > 0.35) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        const schedule = () => {
            if (!rafId) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        update();
        root.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule, { passive: true });

        return () => {
            root.removeEventListener('scroll', schedule);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            if (rafId) {
                window.cancelAnimationFrame(rafId);
            }
            bound.forEach((item) => {
                item.sceneAnim.cancel();
                item.bgAnim?.cancel();
                item.visualAnims.forEach((a) => a.cancel());
            });
        };
    }, [containerRef, enabled, mode]);

    return null;
}
