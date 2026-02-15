import { useEffect, useState } from "react";
import { useRoute, Link } from "wouter";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import {
  Loader2,
  Heart,
  Star,
  ArrowLeft,
  Play,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";

export default function Watch() {
  const [, params] = useRoute("/watch/:id");
  const contentId = params?.id ? parseInt(params.id) : 0;
  const { isAuthenticated, user } = useAuth();

  const [selectedSeason, setSelectedSeason] = useState(1);
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const { data: content, isLoading } = trpc.content.getById.useQuery({
    id: contentId,
  });

  const { data: episodes } = trpc.episodes.getByContent.useQuery(
    { contentId, season: selectedSeason },
    { enabled: content?.type === "series" || content?.type === "anime" }
  );

  const { data: isFavorite, refetch: refetchFavorite } =
    trpc.favorites.check.useQuery(
      { contentId },
      { enabled: isAuthenticated }
    );

  const { data: userRating } = trpc.ratings.getUserRating.useQuery(
    { contentId },
    { enabled: isAuthenticated }
  );

  const { data: allRatings } = trpc.ratings.getByContent.useQuery({
    contentId,
  });

  const addFavorite = trpc.favorites.add.useMutation({
    onSuccess: () => {
      refetchFavorite();
      toast.success("Adicionado aos favoritos!");
    },
  });

  const removeFavorite = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      refetchFavorite();
      toast.success("Removido dos favoritos!");
    },
  });

  const updateHistory = trpc.watchHistory.update.useMutation();

  const submitRating = trpc.ratings.createOrUpdate.useMutation({
    onSuccess: () => {
      toast.success("Avaliação enviada!");
      setComment("");
    },
  });

  useEffect(() => {
    if (userRating) {
      setRating(userRating.rating);
      setComment(userRating.comment || "");
    }
  }, [userRating]);

  useEffect(() => {
    // Update watch history when content loads
    if (content) {
      updateHistory.mutate({
        contentId: content.id,
        season: content.type !== "movie" ? selectedSeason : undefined,
        episode: content.type !== "movie" ? selectedEpisode : undefined,
        progress: 0,
      });
    }
  }, [content, selectedSeason, selectedEpisode]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex h-[80vh] items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12 text-center">
          <h1 className="text-2xl font-bold">Conteúdo não encontrado</h1>
          <Button asChild className="mt-4">
            <Link href="/">
              <a>Voltar para Início</a>
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const getPlayerUrl = () => {
    if (content.type === "movie" && content.imdbId) {
      return `https://playerflixapi.com/filme/${content.imdbId}`;
    }
    if ((content.type === "series" || content.type === "anime") && content.tmdbId) {
      return `https://playerflixapi.com/serie/${content.tmdbId}/${selectedSeason}/${selectedEpisode}`;
    }
    return null;
  };

  const playerUrl = getPlayerUrl();
  const genres = content.genres ? JSON.parse(content.genres) : [];

  const handleToggleFavorite = () => {
    if (isFavorite) {
      removeFavorite.mutate({ contentId });
    } else {
      addFavorite.mutate({ contentId });
    }
  };

  const handleSubmitRating = () => {
    if (rating === 0) {
      toast.error("Selecione uma avaliação de 1 a 5 estrelas");
      return;
    }
    submitRating.mutate({
      contentId,
      rating,
      comment: comment.trim() || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-6">
        {/* Back Button */}
        <Button variant="ghost" className="gap-2 mb-4" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </Button>

        {/* Video Player */}
        <div className="mb-8">
          {playerUrl ? (
            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
              <iframe
                src={playerUrl}
                className="h-full w-full"
                frameBorder="0"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>
          ) : (
            <Card className="flex aspect-video items-center justify-center bg-muted">
              <div className="text-center">
                <Play className="mx-auto h-16 w-16 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">
                  Player não disponível para este conteúdo
                </p>
              </div>
            </Card>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title and Actions */}
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold">{content.title}</h1>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    {content.releaseYear && <span>{content.releaseYear}</span>}
                    {genres.length > 0 && (
                      <>
                        <span>•</span>
                        <span>{genres.join(", ")}</span>
                      </>
                    )}
                  </div>
                </div>
                <Button
                  variant={isFavorite ? "default" : "outline"}
                  size="icon"
                  onClick={handleToggleFavorite}
                >
                  <Heart
                    className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`}
                  />
                </Button>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <Badge variant="secondary">
                  {content.type === "movie"
                    ? "Filme"
                    : content.type === "series"
                    ? "Série"
                    : "Anime"}
                </Badge>
                {content.rating !== null && content.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{content.rating}/5</span>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            {content.description && (
              <div>
                <h2 className="mb-2 text-xl font-semibold">Sinopse</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {content.description}
                </p>
              </div>
            )}

            {/* Episodes Selector for Series/Anime */}
            {(content.type === "series" || content.type === "anime") &&
              content.totalSeasons && (
                <div>
                  <h2 className="mb-4 text-xl font-semibold">Episódios</h2>
                  <div className="space-y-4">
                    {/* Season Selector */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {Array.from(
                        { length: content.totalSeasons },
                        (_, i) => i + 1
                      ).map((season) => (
                        <Button
                          key={season}
                          variant={
                            selectedSeason === season ? "default" : "outline"
                          }
                          onClick={() => {
                            setSelectedSeason(season);
                            setSelectedEpisode(1);
                          }}
                        >
                          Temporada {season}
                        </Button>
                      ))}
                    </div>

                    {/* Episode List */}
                    {episodes && episodes.length > 0 ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {episodes.map((ep) => (
                          <Card
                            key={ep.id}
                            className={`cursor-pointer p-4 transition-colors hover:bg-accent ${
                              selectedEpisode === ep.episode
                                ? "border-primary bg-accent"
                                : ""
                            }`}
                            onClick={() => setSelectedEpisode(ep.episode)}
                          >
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                                <span className="font-semibold">
                                  {ep.episode}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium line-clamp-1">
                                  {ep.title || `Episódio ${ep.episode}`}
                                </p>
                                {ep.duration && (
                                  <p className="text-xs text-muted-foreground">
                                    {ep.duration} min
                                  </p>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">
                        Nenhum episódio disponível para esta temporada.
                      </p>
                    )}
                  </div>
                </div>
              )}

            {/* Ratings and Reviews */}
            <Tabs defaultValue="reviews" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="reviews" className="flex-1">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Avaliações ({allRatings?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="rate" className="flex-1">
                  <Star className="mr-2 h-4 w-4" />
                  Avaliar
                </TabsTrigger>
              </TabsList>

              <TabsContent value="reviews" className="space-y-4">
                {allRatings && allRatings.length > 0 ? (
                  allRatings.map((r) => (
                    <Card key={r.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{r.user?.name || "Usuário"}</p>
                            <div className="flex items-center gap-1">
                              {Array.from({ length: r.rating }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="h-3 w-3 fill-yellow-400 text-yellow-400"
                                />
                              ))}
                            </div>
                          </div>
                          {r.comment && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              {r.comment}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma avaliação ainda. Seja o primeiro a avaliar!
                  </p>
                )}
              </TabsContent>

              <TabsContent value="rate" className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Sua Avaliação
                  </label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setRating(star)}
                            className="transition-transform hover:scale-110"
                          >
                            <Star
                              className={`h-8 w-8 ${
                                star <= rating
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-muted-foreground"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">
                        Comentário (opcional)
                      </label>
                      <Textarea
                        placeholder="Compartilhe sua opinião sobre este conteúdo..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                      />
                    </div>
                <Button onClick={handleSubmitRating} className="w-full">
                  Enviar Avaliação
                </Button>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Poster */}
            {content.posterUrl && (
              <Card className="overflow-hidden">
                <img
                  src={content.posterUrl}
                  alt={content.title}
                  className="w-full"
                />
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
