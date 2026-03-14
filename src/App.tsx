/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, Info, Settings, Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// A good chunk of Pi (approx 3000 digits)
const PI_DIGITS = "314159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651328230664709384460955058223172535940812848111745028410270193852110555964462294895493038196442881097566593344612847564823378678316527120190914564856692346034861045432664821339360726024914127372458700660631558817488152092096282925409171536436789259036001133053054882046652138414695194151160943305727036575959195309218611738193261179310511854807446237996274956735188575272489122793818301194912983367336244065664308602139494639522473719070217986094370277053921717629317675238467481846766940513200056812714526356082778577134275778960917363717872146844090122495343014654958537105079227968925892354201995611212902196086403441815981362977477130996051870721134999999837297804995105973173281609631859502445945534690830264252230825334468503526193118817101000313783875288658753320838142061717766914730359825349042875546873115956286388235378759375195778185778053217122680661300192787661119590921642019893809525720106548586327886593615338182796823030195203530185296899577362259941389124972177528347913151557485724245415069595082953311686172785588907509838175463746493931925506040092770167113900984882401285836160356370766010471018194295559619894676783744944825537977472684710404753464620804668425906949129331367702898915210475216205696602405803815019351125338243003558764024749647326391419927260426992279678235478163600934172164121992458631503028618297455570674983850549458858692699569092721079750930295532116534498720275596023648066549911988183479775356636980742654252786255181841757467289097777279380008164706001614524919217321721477235014144197356854816136115735255213347574184946843852332390739414333454776241686251898356948556209921922218427255025425688767179049460165346680498862723279178608578438382796797668145410095388378636095068006422512520511739298489608412848862694560424196528502221066118630674427862203919494504712371378696095636437191728746776465757396241389086583264599581339047802759009946576407895126946839835259570982582262052248940772671947826848260147699090264013639443745530506820349625245174939965143142980919065925093722169646151570985838741059788595977297549893016175392846813826868386894277415599185592524595395943104997252468084598727364469584865383673622262609912460805124388439045124413654976278079771569143599770012961608944169486855584840635342207222582848864815845602850601684273945226746767889525213852254995466672782398645659611635488623057745649803559363456817432411251507606947945109659609402522887971089314566913686722874894056010150330861792868092087476091782493858900971490967598526136554978189312978482168299894872265880485756401427047755513237964145152374623436454285844479526586782105114135473573952311342716610213596953623144295248493718711014576540359027993440374200731057853906219838744780847848968332144571386875194350643021845319104848100537061468067491927819119793995206141966342875444064374512371819217999839101591956181467514269123974894090718649423196156794520809514655022523160388193014209376213785595663893778708303906979207734672218256259966150142150306803844773454920260541466592520149744285073251866600213243408819071048633173464965145390579626856100550810665879699816357473638405257145910289706414011097120628043903975951567715770042033786993600723055876317635942187312514712053292819182618612586732157919841484882916447060957527069572209175671167229109816909152801735067127485832228718352093539657251210835791513698820914442100675103346711031412671113699086585163983150197016515116851714376576183515565088490998985998238734552833163550764791853589322618548963213293308985706420467525907091548141654985946163718027098199430992448895757128289059232332609729971208443357326548938239119325974636673058360414281388303203824903758985243744170291327656180937734440307074692112019130203303801976211011004492932151608424448596376698389522868478312355265821314495768572624334418930396864262434107732269780280731891544110104468232527162010526522721116603966655730925471105578537634668206531098965269186205647693125705863566201855810072936065987648611791045334885034611365768675324944166803962657978771855608455296541266540853061434443185867697514566140680070023787765913440171274947042056223053899456131407112700040785473326993908145466464588079727082321546100948252328944466586513015619320933073365966240656647461473031959748056299215891275727";

const COLOR_MAP: Record<string, string> = {
  '0': '#ff4444', // Red
  '1': '#ff8844', // Orange
  '2': '#ffcc44', // Yellow
  '3': '#88ff44', // Green
  '4': '#44ff88', // Teal
  '5': '#44ccff', // Sky
  '6': '#4488ff', // Blue
  '7': '#8844ff', // Indigo
  '8': '#cc44ff', // Purple
  '9': '#ff44cc', // Pink
};

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gridSize, setGridSize] = useState({ cols: 80, rows: 60 });
  const [showInfo, setShowInfo] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [colorMode, setColorMode] = useState<'multi' | 'mono'>('mono');
  const rainOffsetsRef = useRef<number[]>(Array.from({ length: 200 }, () => Math.floor(Math.random() * PI_DIGITS.length)));

  // Initialize camera
  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: false
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            setIsCameraActive(true);
          };
        }
      } catch (err) {
        console.error("Camera access error:", err);
        setError("카메라에 접근할 수 없습니다. 권한을 확인해주세요.");
      }
    }
    setupCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Animation loop
  useEffect(() => {
    if (!isCameraActive) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;

    let animationFrameId: number;
    let lastRainUpdate = 0;

    const render = (time: number) => {
      // Ensure video is ready
      if (video.readyState < 2) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // Update rain offsets every ~50ms
      if (time - lastRainUpdate > 50) {
        rainOffsetsRef.current = rainOffsetsRef.current.map(offset => (offset + 1) % PI_DIGITS.length);
        lastRainUpdate = time;
      }

      const { cols, rows } = gridSize;
      
      // Set canvas size to match window or container
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }

      const cellWidth = canvas.width / cols;
      const cellHeight = canvas.height / rows;

      // Draw video to temp canvas for processing
      tempCanvas.width = cols;
      tempCanvas.height = rows;
      
      // Mirror the draw call to temp canvas
      tempCtx.save();
      tempCtx.scale(-1, 1);
      tempCtx.translate(-cols, 0);
      tempCtx.drawImage(video, 0, 0, cols, rows);
      tempCtx.restore();

      const imageData = tempCtx.getImageData(0, 0, cols, rows);
      const pixels = imageData.data;

      // Clear background to pure black
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${Math.max(cellWidth, cellHeight) * 1.3}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];
          
          // Calculate brightness (0-1)
          const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          
          // Invert brightness: darker areas (face) become brighter digits
          const displayBrightness = 1 - brightness;
          
          const colOffset = rainOffsetsRef.current[x % rainOffsetsRef.current.length] || 0;
          const digitIndex = (y + colOffset) % PI_DIGITS.length;
          const digit = PI_DIGITS[digitIndex];
          
          // Threshold on display brightness
          if (displayBrightness > 0.1) {
            // Set color based on mode
            const alpha = Math.min(1, displayBrightness * 1.3);
            
            if (colorMode === 'multi') {
              const baseColor = COLOR_MAP[digit] || '#ffffff';
              // Convert hex to rgba for alpha support
              const r = parseInt(baseColor.slice(1, 3), 16);
              const g = parseInt(baseColor.slice(3, 5), 16);
              const b = parseInt(baseColor.slice(5, 7), 16);
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            } else {
              ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            }
            
            const posX = x * cellWidth + cellWidth / 2;
            const posY = y * cellHeight + cellHeight / 2;
            
            ctx.fillText(digit, posX, posY);
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isCameraActive, gridSize, colorMode]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  return (
    <div className="relative w-full h-screen bg-[#050505] overflow-hidden font-sans text-white">
      {/* Hidden Video Element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="hidden"
      />

      {/* Main Rendering Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-none"
      />

      {/* Overlay UI */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 md:p-10">
        {/* Header */}
        <div className="flex justify-between items-start pointer-events-auto">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none">
              Pi <span className="text-emerald-400">Vision</span>
            </h1>
            <p className="text-xs md:text-sm font-mono opacity-50 mt-2 tracking-widest uppercase">
              Neural Constant Mapping // v1.0.4
            </p>
          </motion.div>

          <div className="flex gap-4">
            <button 
              onClick={() => setShowInfo(!showInfo)}
              className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-colors backdrop-blur-md"
            >
              <Info size={20} />
            </button>
            <button 
              onClick={toggleFullscreen}
              className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-colors backdrop-blur-md"
            >
              {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
            </button>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="flex justify-between items-end pointer-events-auto">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 bg-black/40 backdrop-blur-xl p-4 rounded-2xl border border-white/5">
              <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-widest">Live Stream Active</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono opacity-40 uppercase tracking-widest mb-1">Color Mode</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setColorMode('multi')}
                  className={`px-3 py-1 rounded-md text-[10px] font-mono border transition-all ${
                    colorMode === 'multi' 
                      ? 'bg-emerald-500 border-emerald-500 text-black font-bold' 
                      : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  컬러 (숫자별 고유색)
                </button>
                <button
                  onClick={() => setColorMode('mono')}
                  className={`px-3 py-1 rounded-md text-[10px] font-mono border transition-all ${
                    colorMode === 'mono' 
                      ? 'bg-emerald-500 border-emerald-500 text-black font-bold' 
                      : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  흑백 (화이트)
                </button>
              </div>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-[10px] font-mono opacity-40 uppercase tracking-widest mb-1">Density Control</span>
              <div className="flex gap-2">
                {[40, 60, 80, 100].map((size) => (
                  <button
                    key={size}
                    onClick={() => setGridSize({ cols: size, rows: Math.round(size * 0.75) })}
                    className={`px-3 py-1 rounded-md text-[10px] font-mono border transition-all ${
                      gridSize.cols === size 
                        ? 'bg-emerald-500 border-emerald-500 text-black font-bold' 
                        : 'bg-white/5 border-white/10 hover:border-white/30'
                    }`}
                  >
                    {size}x{Math.round(size * 0.75)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm pointer-events-auto"
            onClick={() => setShowInfo(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full bg-[#111] border border-white/10 p-8 rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold italic uppercase tracking-tight">System Information</h2>
                <button onClick={() => setShowInfo(false)} className="opacity-50 hover:opacity-100 transition-opacity">
                  <Minimize2 size={20} />
                </button>
              </div>
              
              <div className="space-y-6 text-sm text-white/70 leading-relaxed">
                <p>
                  <strong className="text-white">Pi Vision</strong>은 원주율($\pi$)의 무한한 숫자를 활용하여 실시간 비디오 스트림을 재구성합니다.
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="text-emerald-400 font-bold mb-1">Computer Vision</div>
                    <p className="text-[11px]">얼굴의 명암을 분석하여 원주율 숫자의 밀도와 투명도를 실시간으로 조절합니다.</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div className="text-emerald-400 font-bold mb-1">Dynamic Color</div>
                    <p className="text-[11px]">0부터 9까지의 각 숫자는 고유한 색상 값을 가지며, 화면 전체에 조화롭게 배치됩니다.</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-white/40 mb-3">Color Mapping</h3>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(COLOR_MAP).map(([digit, color]) => (
                      <div key={digit} className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-full border border-white/5">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                        <span className="text-[10px] font-mono">{digit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setShowInfo(false)}
                className="w-full mt-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-2xl transition-colors uppercase tracking-widest text-xs"
              >
                Return to Stream
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-[100] p-6 text-center">
          <div className="max-w-xs">
            <Camera className="mx-auto mb-4 text-red-500" size={48} />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-sm text-white/60 mb-6">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-white text-black font-bold rounded-full flex items-center gap-2 mx-auto"
            >
              <RefreshCw size={18} /> Retry
            </button>
          </div>
        </div>
      )}

      {/* Initial Loading State */}
      {!isCameraActive && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-[100]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
            <span className="text-xs font-mono uppercase tracking-[0.3em] animate-pulse">Initializing Vision...</span>
          </div>
        </div>
      )}
    </div>
  );
}
