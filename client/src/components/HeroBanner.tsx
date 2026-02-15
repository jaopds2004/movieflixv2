import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";

interface Banner {
  id: number;
  title: string;
  description: string | null;
  youtubeTrailerUrl: string;
  backdropUrl: string | null;
  isActive: number;
  displayOrder: number;
}

interface HeroBannerProps {
  banners: Banner[];
}

// Extract YouTube video ID from URL
function getYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

export default function HeroBanner({ banners }: HeroBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const [isMuted, setIsMuted] = useState(true);
  const [autoplay, setAutoplay] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const currentBanner = banners[currentIndex];

  // Auto-advance carousel
  useEffect(() => {
    if (!autoplay || banners.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 15000); // Change banner every 15 seconds (enough time to watch trailer)

    return () => clearInterval(interval);
  }, [autoplay, banners.length]);

  // Control iframe mute state
  useEffect(() => {
    if (iframeRef.current) {
      const iframe = iframeRef.current;
      const command = isMuted ? 'mute' : 'unMute';
      
      // Send postMessage to YouTube iframe
      iframe.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func: command, args: [] }),
        '*'
      );
    }
  }, [isMuted]);

  const handlePrevious = () => {
    setAutoplay(false);
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setAutoplay(false);
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };



  if (!currentBanner) return null;

  const videoId = getYouTubeVideoId(currentBanner.youtubeTrailerUrl);

  return (
    <>
      <div className="relative w-full h-[70vh] min-h-[500px] overflow-hidden">
        {/* Background Video Player */}
        {videoId ? (
          <div className="absolute inset-0">
            <iframe
              ref={iframeRef}
              className="absolute inset-0 w-full h-full scale-150 pointer-events-none"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&playsinline=1&rel=0&showinfo=0&enablejsapi=1&origin=${window.location.origin}`}
              title={currentBanner.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              style={{
                border: 'none',
                pointerEvents: 'none',
              }}
            />
            {/* Dark gradient overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          </div>
        ) : currentBanner.backdropUrl ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${currentBanner.backdropUrl})`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20">
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          </div>
        )}

        {/* Content */}
        <div className="relative h-full container flex items-center">
          <div className="max-w-2xl space-y-6">
            <h1 className="text-5xl md:text-7xl font-bold leading-tight drop-shadow-2xl">
              {currentBanner.title}
            </h1>

            {currentBanner.description && (
              <p className="text-lg md:text-xl text-muted-foreground line-clamp-3 drop-shadow-lg">
                {currentBanner.description}
              </p>
            )}


          </div>
        </div>

        {/* Audio Control Button - Smaller and more discrete */}
        {videoId && (
          <button
            onClick={toggleMute}
            className="absolute top-20 right-6 bg-background/40 hover:bg-background/70 backdrop-blur-sm rounded-full p-2 transition-all z-30 border border-border/30"
            aria-label={isMuted ? "Ativar som" : "Desativar som"}
            title={isMuted ? "Ativar som" : "Desativar som"}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        )}

        {/* Navigation Controls */}
        {banners.length > 1 && (
          <>
            <button
              onClick={handlePrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/50 hover:bg-background/80 backdrop-blur-sm rounded-full p-3 transition-all z-30"
              aria-label="Banner anterior"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/50 hover:bg-background/80 backdrop-blur-sm rounded-full p-3 transition-all z-30"
              aria-label="Próximo banner"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-30">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setCurrentIndex(index);
                    setAutoplay(false);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-12 bg-primary"
                      : "w-6 bg-muted-foreground/50 hover:bg-muted-foreground"
                  }`}
                  aria-label={`Ir para banner ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>


    </>
  );
}
