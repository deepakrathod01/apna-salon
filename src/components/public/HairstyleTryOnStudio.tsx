"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Camera,
  Check,
  Loader2,
  ScanFace,
  Upload,
  VideoOff,
  X,
  Calendar,
} from "lucide-react";

type FaceCut = "Oval" | "Square" | "Round" | "Diamond" | "Heart";

interface CutCard {
  id: string;
  name: string;
  image: string;
  spec: string;
  reason: string;
}

const FACE_RECOMMENDATIONS: Record<
  FaceCut,
  {
    summary: string;
    best: CutCard[];
    avoid: CutCard[];
  }
> = {
  Oval: {
    summary: "Balanced proportions — almost every sharp cut works cleanly.",
    best: [
      {
        id: "textured-crop",
        name: "Textured Crop Skin Fade",
        image: "/images/mens-haircut-classic.jpg",
        spec: "Mid Skin Fade · Textured Top",
        reason: "Highlights balanced cheekbones without adding excess height.",
      },
      {
        id: "side-part",
        name: "Executive Side Part Taper",
        image: "/images/mens-styling-studio.jpg",
        spec: "#1.5 Taper · Clean Part",
        reason: "Frames a natural jawline with timeless proportion.",
      },
    ],
    avoid: [
      {
        id: "heavy-fringe",
        name: "Heavy Forward Fringe",
        image: "/images/mens-grooming-care.jpg",
        spec: "Blunt Full Bangs",
        reason: "Covers your forehead and makes an oval face appear rounder.",
      },
    ],
  },
  Square: {
    summary: "Strong jawline & broad forehead — crisp fades accentuate structure.",
    best: [
      {
        id: "razor-fade",
        name: "High Skin Fade & Short Crop",
        image: "/images/mens-haircut-classic.jpg",
        spec: "0 Skin Fade · Crisp Line-Up",
        reason: "Sharpens your angular jaw and keeps sides ultra-clean.",
      },
      {
        id: "beard-sculpt",
        name: "Short Taper + Boxed Beard",
        image: "/images/mens-beard-portrait.jpg",
        spec: "Scissor Taper · #2 Beard",
        reason: "Refines a strong chin without adding boxy bulk.",
      },
    ],
    avoid: [
      {
        id: "center-part",
        name: "Flat Center-Parted Length",
        image: "/images/mens-shave-ritual.jpg",
        spec: "Equal-Length Sides",
        reason: "Widens the jawline further and softens natural definition.",
      },
    ],
  },
  Round: {
    summary: "Softer angles — vertical height and tight sides elongate the face.",
    best: [
      {
        id: "pompadour",
        name: "Sharp Volume & Tight Fade",
        image: "/images/mens-styling-studio.jpg",
        spec: "0.5 High Fade · Lifted Front",
        reason: "Adds vertical structure to visually lengthen rounder cheeks.",
      },
      {
        id: "beard-angle",
        name: "Angular Fade + Sculpted Beard",
        image: "/images/mens-beard-portrait.jpg",
        spec: "Tight Sides · Tapered Chin",
        reason: "Creates a sharper jawline silhouette.",
      },
    ],
    avoid: [
      {
        id: "buzz-round",
        name: "Uniform Round Buzz Cut",
        image: "/images/mens-grooming-care.jpg",
        spec: "All-Over #2 Guard",
        reason: "Mirrors roundness without adding angles or height.",
      },
    ],
  },
  Diamond: {
    summary: "High cheekbones with narrower jaw — textured volume balances width.",
    best: [
      {
        id: "textured-fringe",
        name: "Textured Crop & Taper",
        image: "/images/mens-haircut-classic.jpg",
        spec: "#1.5 Taper · Textured Top",
        reason: "Adds width at the forehead to balance prominent cheekbones.",
      },
      {
        id: "classic-beard",
        name: "Classic Cut + Full Beard",
        image: "/images/mens-beard-portrait.jpg",
        spec: "Scissor Cut · Full Jawline",
        reason: "Strengthens a narrower chin for balanced symmetry.",
      },
    ],
    avoid: [
      {
        id: "ultra-tight-sides",
        name: "High & Tight Zero Sides",
        image: "/images/mens-shave-ritual.jpg",
        spec: "High 0 Fade · Short Top",
        reason: "Can over-emphasize cheekbone width relative to the forehead.",
      },
    ],
  },
  Heart: {
    summary: "Broader forehead tapering to chin — softer sides keep balance.",
    best: [
      {
        id: "scissor-taper",
        name: "Scissor Taper & Natural Texture",
        image: "/images/mens-styling-studio.jpg",
        spec: "Scissor Sides · Medium Top",
        reason: "Balances forehead width with natural movement.",
      },
      {
        id: "stubble-combo",
        name: "Clean Cut + Defined Beard",
        image: "/images/mens-beard-portrait.jpg",
        spec: "#2 Taper · Boxed Beard",
        reason: "Adds fullness around the lower jaw.",
      },
    ],
    avoid: [
      {
        id: "slick-high",
        name: "Ultra-Slicked High Undercut",
        image: "/images/mens-haircut-classic.jpg",
        spec: "Slicked Back · Shaved Sides",
        reason: "Draws attention to a wider forehead and narrows the chin.",
      },
    ],
  },
};

function classifyFaceLandmarks(
  landmarks: Array<{ x: number; y: number; z: number }>
): FaceCut {
  const dist = (a: number, b: number) => {
    const dx = landmarks[a].x - landmarks[b].x;
    const dy = landmarks[a].y - landmarks[b].y;
    return Math.hypot(dx, dy);
  };

  const faceLength = dist(10, 152);
  const foreheadWidth = dist(54, 284);
  const cheekboneWidth = dist(234, 454);
  const jawWidth = dist(172, 397);

  const lengthToCheek = faceLength / Math.max(0.001, cheekboneWidth);
  const jawToCheek = jawWidth / Math.max(0.001, cheekboneWidth);
  const foreheadToJaw = foreheadWidth / Math.max(0.001, jawWidth);

  if (lengthToCheek < 1.18 && jawToCheek > 0.78) return "Round";
  if (jawToCheek > 0.86 && lengthToCheek <= 1.32) return "Square";
  if (foreheadToJaw > 1.18 && jawToCheek < 0.76) return "Heart";
  if (cheekboneWidth > foreheadWidth * 1.08 && jawToCheek < 0.78) return "Diamond";
  return "Oval";
}

export function HairstyleTryOnStudio() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [detectedCut, setDetectedCut] = useState<FaceCut>("Oval");
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const analyzeImageElement = async (imgEl: HTMLImageElement) => {
    setAnalyzing(true);
    setStatusNote(null);
    try {
      await imgEl.decode().catch(() => {});
      if (!imgEl.naturalWidth || !imgEl.naturalHeight) {
        throw new Error("Image not ready");
      }

      const offscreen = document.createElement("canvas");
      const maxDim = 640;
      const scale = Math.min(1, maxDim / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
      offscreen.width = Math.max(1, Math.round(imgEl.naturalWidth * scale));
      offscreen.height = Math.max(1, Math.round(imgEl.naturalHeight * scale));
      const ctx = offscreen.getContext("2d");
      if (ctx) {
        ctx.drawImage(imgEl, 0, 0, offscreen.width, offscreen.height);
      }

      const vision = await import("@mediapipe/tasks-vision");
      const fileset = await vision.FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );
      const landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "CPU",
        },
        outputFaceBlendshapes: false,
        runningMode: "IMAGE",
        numFaces: 1,
      });

      const result = landmarker.detect(offscreen);
      landmarker.close();

      if (result.faceLandmarks && result.faceLandmarks.length > 0) {
        const cut = classifyFaceLandmarks(result.faceLandmarks[0]);
        setDetectedCut(cut);
        setHasAnalyzed(true);
      } else {
        setHasAnalyzed(true);
        setStatusNote(
          "No clear front face detected — showing Oval defaults. You can also switch face cut manually."
        );
      }
    } catch {
      setHasAnalyzed(true);
      setStatusNote(
        "Offline/fallback mode active — select your face cut below for instant recommendations."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const startCamera = async () => {
    setStatusNote(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusNote("Camera unavailable here — please upload a photo.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      });
    } catch {
      setStatusNote("Camera permission denied — upload a photo instead.");
    }
  };

  const captureAndAnalyze = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 540;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setPhotoDataUrl(dataUrl);
    stopCamera();
    requestAnimationFrame(() => {
      if (imgRef.current) analyzeImageElement(imgRef.current);
    });
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoDataUrl(reader.result);
        requestAnimationFrame(() => {
          if (imgRef.current) analyzeImageElement(imgRef.current);
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const rec = FACE_RECOMMENDATIONS[detectedCut];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Clean Selfie / Upload Scanner */}
      <div className="lg:col-span-5 space-y-4">
        <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#1E293B] bg-[#0F172A]">
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover -scale-x-100"
            />
          ) : photoDataUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              ref={imgRef}
              src={photoDataUrl}
              alt="Face cut scan"
              className="h-full w-full object-cover"
            />
          ) : (
            <Image
              src="/images/mens-styling-studio.jpg"
              alt="Upload or capture selfie for face-cut detection"
              fill
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover opacity-50"
            />
          )}

          {analyzing && (
            <div className="absolute inset-0 bg-[#05070B]/70 backdrop-blur-xs flex flex-col items-center justify-center gap-3 overflow-hidden">
              <div className="animate-scan-sweep absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent shadow-[0_0_16px_#3B82F6]" />
              <Loader2 className="h-7 w-7 text-[#3B82F6] animate-spin" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#60A5FA]">
                Laser Scanning Face Cut...
              </p>
            </div>
          )}

          {cameraActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-10 border border-dashed border-[#3B82F6]/80 rounded-full"
            />
          )}
        </div>

        {statusNote && (
          <p className="text-xs text-[#94A3B8] border border-[#1E293B] bg-[#0F172A] px-3.5 py-2">
            {statusNote}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          {!cameraActive ? (
            <button
              type="button"
              onClick={startCamera}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] hover:brightness-110 transition"
            >
              <Camera className="h-4 w-4" />
              <span>Take Selfie</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={captureAndAnalyze}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-3 text-xs font-bold uppercase tracking-[0.14em]"
              >
                <ScanFace className="h-4 w-4" />
                <span>Capture &amp; Scan</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 border border-[#1E293B] bg-[#0F172A] text-white px-4 py-3 text-xs"
              >
                <VideoOff className="h-4 w-4" />
              </button>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 border border-[#1E293B] bg-[#0F172A] text-white px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:border-[#3B82F6]"
          >
            <Upload className="h-4 w-4 text-[#3B82F6]" />
            <span>Upload Photo</span>
          </button>
        </div>
      </div>

      {/* Right: Detected Face Cut + Best vs Avoid Visual Cards */}
      <motion.div
        key={detectedCut}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-7 space-y-4"
      >
        <div className="border border-[#1E293B] bg-[#0F172A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#60A5FA]">
              {hasAnalyzed ? "Detected Face Cut" : "Face Cut Profile"}
            </p>
            <h3 className="font-editorial text-3xl text-white mt-0.5">
              {detectedCut} Face
            </h3>
            <p className="text-xs text-[#94A3B8] mt-1">{rec.summary}</p>
          </div>
          <div className="flex flex-wrap gap-1.5 shrink-0">
            {(["Oval", "Square", "Round", "Diamond", "Heart"] as FaceCut[]).map(
              (shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => setDetectedCut(shape)}
                  className={`px-3 py-1.5 text-[11px] font-semibold border transition ${
                    detectedCut === shape
                      ? "bg-[#2563EB] border-[#3B82F6] text-white"
                      : "bg-[#05070B] border-[#1E293B] text-[#94A3B8] hover:text-white"
                  }`}
                >
                  {shape}
                </button>
              )
            )}
          </div>
        </div>

        {/* Best Matches */}
        <div className="space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">
            <Check className="h-4 w-4" /> Best Cuts for {detectedCut} Face
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {rec.best.map((cut) => (
              <div
                key={cut.id}
                className="border border-emerald-500/35 bg-[#0F172A] overflow-hidden"
              >
                <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-[#05070B]">
                  <Image
                    src={cut.image}
                    alt={cut.name}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover"
                  />
                  <span className="absolute top-2 left-2 bg-emerald-600 text-white px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
                    Best Match
                  </span>
                </div>
                <div className="p-2.5 sm:p-4 space-y-1">
                  <h4 className="font-editorial text-base sm:text-xl leading-tight text-white">
                    {cut.name}
                  </h4>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-[#60A5FA]">
                    {cut.spec}
                  </p>
                  <p className="hidden sm:block text-xs text-[#94A3B8] pt-1">
                    {cut.reason}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What to Avoid */}
        <div className="space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-rose-400">
            <X className="h-4 w-4" /> What to Avoid
          </p>
          <div className="grid grid-cols-1 gap-3">
            {rec.avoid.map((cut) => (
              <div
                key={cut.id}
                className="border border-rose-500/30 bg-[#0F172A] p-4 flex items-center gap-4"
              >
                <div className="relative h-16 w-20 shrink-0 overflow-hidden bg-[#05070B]">
                  <Image
                    src={cut.image}
                    alt={cut.name}
                    fill
                    loading="eager"
                    sizes="80px"
                    className="object-cover opacity-70"
                  />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-editorial text-lg text-white">{cut.name}</h4>
                    <span className="text-[10px] font-bold uppercase text-rose-400">
                      Skip
                    </span>
                  </div>
                  <p className="text-xs text-[#94A3B8]">{cut.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Link
          href="/#book"
          className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white py-3.5 text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 hover:-translate-y-0.5 active:scale-[0.98] transition-all"
        >
          <Calendar className="h-4 w-4" />
          <span>Book Your Recommended Cut</span>
        </Link>
      </motion.div>
    </div>
  );
}
