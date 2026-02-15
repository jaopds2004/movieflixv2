import { Link } from "wouter";
import { Star, Play } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ContentCardProps {
  id: number;
  title: string;
  type: "movie" | "series" | "anime";
  posterUrl?: string | null;
  releaseYear?: number | null;
  rating?: number | null;
  genres?: string | null;
}

export default function ContentCard({
  id,
  title,
  type,
  posterUrl,
  releaseYear,
  rating,
  genres,
}: ContentCardProps) {
  const typeLabels = {
    movie: "Filme",
    series: "Série",
    anime: "Anime",
  };

  const genresList = genres ? JSON.parse(genres) : [];

  return (
    <Link href={`/watch/${id}`}>
      <Card className="group relative overflow-hidden border-0 bg-card transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-primary/20 cursor-pointer">
          {/* Poster Image */}
          <div className="relative aspect-[2/3] overflow-hidden bg-muted">
            {posterUrl ? (
              <img
                src={posterUrl}
                alt={title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                <Play className="h-16 w-16" />
              </div>
            )}

            {/* Overlay on Hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <Button size="sm" className="w-full gap-2">
                  <Play className="h-4 w-4" />
                  Assistir
                </Button>
              </div>
            </div>

            {/* Type Badge */}
            <Badge
              variant="secondary"
              className="absolute top-2 left-2 bg-background/80 backdrop-blur-sm"
            >
              {typeLabels[type]}
            </Badge>

            {/* Rating */}
            {rating !== null && rating !== undefined && rating > 0 && (
              <div className="absolute top-2 right-2 flex items-center gap-1 rounded-md bg-background/80 px-2 py-1 backdrop-blur-sm">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs font-semibold">{rating}/5</span>
              </div>
            )}
          </div>

          {/* Content Info */}
          <div className="p-3">
            <h3 className="line-clamp-1 font-semibold text-sm">{title}</h3>
            <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
              {releaseYear && <span>{releaseYear}</span>}
              {genresList.length > 0 && (
                <>
                  <span>•</span>
                  <span className="line-clamp-1">{genresList.slice(0, 2).join(", ")}</span>
                </>
              )}
            </div>
          </div>
        </Card>
    </Link>
  );
}
