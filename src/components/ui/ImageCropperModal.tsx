'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type CropAspect = '9:16' | '3:4' | '4:5' | '1:1' | '16:9' | '1200:630';

interface ImageCropperInputProps {
    label: string;
    defaultAspect?: CropAspect;
    onCropped: (file: File) => void;
    buttonLabel?: string;
}

const PRESETS = [
    { id: '9:16' as const, label: '9:16 Layar HP', w: 9, h: 16 },
    { id: '3:4' as const, label: '3:4 Potret', w: 3, h: 4 },
    { id: '4:5' as const, label: '4:5 Kartu', w: 4, h: 5 },
    { id: '1:1' as const, label: '1:1 Kotak', w: 1, h: 1 },
    { id: '16:9' as const, label: '16:9 Lebar', w: 16, h: 9 },
    { id: '1200:630' as const, label: '1.91:1 Cover WhatsApp', w: 1200, h: 630 },
];

export function ImageCropperInput({
    label,
    defaultAspect = '3:4',
    onCropped,
    buttonLabel = 'Pilih & Crop Foto',
}: ImageCropperInputProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });

    const [open, setOpen] = useState(false);
    const [aspect, setAspect] = useState<CropAspect>(defaultAspect);
    const [zoom, setZoom] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [fileName, setFileName] = useState('photo.jpg');
    const [previewUrl, setPreviewUrl] = useState('');
    const [sizeInfo, setSizeInfo] = useState('');

    const getDims = useCallback((aspectId: CropAspect) => {
        const preset = PRESETS.find((p) => p.id === aspectId) ?? PRESETS[0];
        const base = 300;
        return preset.w >= preset.h
            ? { cw: base, ch: Math.round((base * preset.h) / preset.w) }
            : { cw: Math.round((base * preset.w) / preset.h), ch: base };
    }, []);

    const clampOffset = useCallback(
        (raw: { x: number; y: number }, curZoom: number, curAspect: CropAspect) => {
            const img = imgRef.current;
            if (!img) {
                return { x: 0, y: 0 };
            }
            const { cw, ch } = getDims(curAspect);
            const scale = Math.max(cw / img.width, ch / img.height) * curZoom;
            const maxX = Math.max(0, (img.width * scale - cw) / 2);
            const maxY = Math.max(0, (img.height * scale - ch) / 2);
            return {
                x: Math.max(-maxX, Math.min(maxX, raw.x)),
                y: Math.max(-maxY, Math.min(maxY, raw.y)),
            };
        },
        [getDims],
    );

    const draw = useCallback(
        (curZoom = zoom, curOffset = offset, curAspect = aspect) => {
            const canvas = canvasRef.current;
            const img = imgRef.current;
            if (!canvas || !img) {
                return;
            }
            const { cw, ch } = getDims(curAspect);
            canvas.width = cw;
            canvas.height = ch;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return;
            }

            const baseScale = Math.max(cw / img.width, ch / img.height);
            const scale = baseScale * curZoom;
            const drawW = img.width * scale;
            const drawH = img.height * scale;
            const clamped = clampOffset(curOffset, curZoom, curAspect);

            ctx.fillStyle = '#140d0e';
            ctx.fillRect(0, 0, cw, ch);
            ctx.drawImage(img, (cw - drawW) / 2 + clamped.x, (ch - drawH) / 2 + clamped.y, drawW, drawH);
        },
        [aspect, clampOffset, getDims, offset, zoom],
    );

    useEffect(() => {
        if (open) {
            draw();
        }
    }, [open, zoom, offset, aspect, draw]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !file.type.startsWith('image/')) {
            return;
        }
        setFileName(file.name.replace(/\.[^.]+$/, '') + '.jpg');
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                imgRef.current = img;
                setZoom(1);
                setOffset({ x: 0, y: 0 });
                setOpen(true);
            };
            img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleApply = () => {
        const img = imgRef.current;
        if (!img) {
            return;
        }
        const { cw, ch } = getDims(aspect);
        const factor = 1400 / Math.max(cw, ch);
        const out = document.createElement('canvas');
        out.width = Math.round(cw * factor);
        out.height = Math.round(ch * factor);
        const ctx = out.getContext('2d');
        if (!ctx) {
            return;
        }

        const baseScale = Math.max(out.width / img.width, out.height / img.height);
        const scale = baseScale * zoom;
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const clamped = clampOffset(offset, zoom, aspect);
        const maxOutX = Math.max(0, (drawW - out.width) / 2);
        const maxOutY = Math.max(0, (drawH - out.height) / 2);
        const shiftX = Math.max(-maxOutX, Math.min(maxOutX, clamped.x * factor));
        const shiftY = Math.max(-maxOutY, Math.min(maxOutY, clamped.y * factor));
        const dx = (out.width - drawW) / 2 + shiftX;
        const dy = (out.height - drawH) / 2 + shiftY;

        ctx.fillStyle = '#140d0e';
        ctx.fillRect(0, 0, out.width, out.height);
        ctx.drawImage(img, dx, dy, drawW, drawH);

        out.toBlob(
            (blob) => {
                if (!blob) {
                    return;
                }
                const file = new File([blob], fileName, { type: 'image/jpeg' });
                setPreviewUrl(out.toDataURL('image/jpeg', 0.72));
                setSizeInfo(`${out.width}x${out.height} px (${Math.max(1, Math.round(blob.size / 1024))} KB)`);
                setOpen(false);
                onCropped(file);
            },
            'image/jpeg',
            0.84,
        );
    };

    return (
        <div className="space-y-2">
            <div className="ui-label">{label}</div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="ui-btn ui-btn-secondary ui-btn-sm"
                >
                    {buttonLabel}
                </button>
                {sizeInfo && <span className="text-[11px] text-cocoa-500 dark:text-zinc-400">{sizeInfo}</span>}
            </div>
            {previewUrl && (
                <div className="flex items-center gap-3 pt-1">
                    <img src={previewUrl} alt="Pratinjau crop" className="h-16 w-16 rounded-xl object-cover shadow-sm" />
                    <button type="button" onClick={() => setOpen(true)} className="text-xs font-medium text-crimson-700 underline">
                        Atur ulang crop
                    </button>
                </div>
            )}

            {open && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 text-cocoa-900 shadow-2xl dark:bg-[#17171b] dark:text-zinc-100">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold">Potong &amp; Kompres Foto</h3>
                            <button type="button" onClick={() => setOpen(false)} className="text-xs text-cocoa-500">
                                Tutup
                            </button>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                            {PRESETS.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => {
                                        setAspect(p.id);
                                        setOffset({ x: 0, y: 0 });
                                    }}
                                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                                        aspect === p.id
                                            ? 'bg-crimson-700 text-white'
                                            : 'bg-crimson-50 text-cocoa-700 dark:bg-zinc-800 dark:text-zinc-300'
                                    }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>

                        <div className="mt-4 flex justify-center">
                            <canvas
                                ref={canvasRef}
                                className="cursor-grab rounded-xl border border-cream-300 touch-none active:cursor-grabbing dark:border-zinc-700"
                                onPointerDown={(e) => {
                                    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
                                    e.currentTarget.setPointerCapture(e.pointerId);
                                }}
                                onPointerMove={(e) => {
                                    if (!dragRef.current.active) {
                                        return;
                                    }
                                    const dx = e.clientX - dragRef.current.lastX;
                                    const dy = e.clientY - dragRef.current.lastY;
                                    dragRef.current.lastX = e.clientX;
                                    dragRef.current.lastY = e.clientY;
                                    setOffset((prev) => clampOffset({ x: prev.x + dx, y: prev.y + dy }, zoom, aspect));
                                }}
                                onPointerUp={() => {
                                    dragRef.current.active = false;
                                }}
                                onPointerCancel={() => {
                                    dragRef.current.active = false;
                                }}
                            />
                        </div>

                        <div className="mt-4 space-y-1">
                            <div className="flex justify-between text-xs text-cocoa-500 dark:text-zinc-400">
                                <span>Perbesar</span>
                                <span>{zoom.toFixed(1)}x</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="3"
                                step="0.05"
                                value={zoom}
                                onChange={(e) => {
                                    const nextZoom = Number(e.target.value);
                                    setZoom(nextZoom);
                                    setOffset((prev) => clampOffset(prev, nextZoom, aspect));
                                }}
                                className="w-full accent-crimson-700"
                            />
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <button type="button" onClick={() => setOpen(false)} className="ui-btn ui-btn-secondary ui-btn-sm">
                                Batal
                            </button>
                            <button type="button" onClick={handleApply} className="ui-btn ui-btn-primary ui-btn-sm">
                                Pakai Foto
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
