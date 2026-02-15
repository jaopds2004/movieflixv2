import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import ContentCard from "@/components/ContentCard";
import HeroBanner from "@/components/HeroBanner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Loader2, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();
  
  const { data: banners, isLoading: bannersLoading } = trpc.banners.getActive.useQuery();
  
  const { data: movies, isLoading: moviesLoading } = trpc.content.getByType.useQuery({
    type: "movie",
    limit: 6,
  });

  const { data: series, isLoading: seriesLoading } = trpc.content.getByType.useQuery({
    type: "series",
    limit: 6,
  });

  const { data: anime, isLoading: animeLoading } = trpc.content.getByType.useQuery({
    type: "anime",
    limit: 6,
  });

  const { data: recommendations } = trpc.recommendations.getPersonalized.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Banner Section */}
      {bannersLoading ? (
        <section className="relative h-[70vh] flex items-center justify-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </section>
      ) : banners && banners.length > 0 ? (
        <HeroBanner banners={banners} />
      ) : (
        <section className="relative h-[70vh] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
          
          <div className="container relative z-20 flex h-full flex-col justify-center">
            <div className="max-w-2xl space-y-6">
              <h1 className="text-5xl font-bold tracking-tight lg:text-7xl">
                Bem-vindo ao{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  MovieFlix
                </span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Assista aos melhores filmes, séries e animes em alta qualidade.
                Tudo em um só lugar.
              </p>
              <div className="flex gap-4">
                <Button size="lg" className="gap-2" asChild>
                  <Link href="/movies">
                    Explorar Filmes
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/series">
                    Ver Séries
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recommendations Section (for authenticated users) */}
      {isAuthenticated && recommendations && recommendations.length > 0 && (
        <section className="container py-12">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="h-6 w-6 text-primary" />
              <h2 className="text-2xl font-bold">Recomendado para Você</h2>
            </div>
            <Button variant="ghost" className="gap-2" asChild>
              <Link href="/recommendations">
                Ver Todas
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recommendations.map((content) => (
              <ContentCard key={content.id} {...content} />
            ))}
          </div>
        </section>
      )}

      {/* Movies Section */}
      <section className="container py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Filmes Populares</h2>
          <Button variant="ghost" className="gap-2" asChild>
            <Link href="/movies">
              Ver Todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        {moviesLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : movies && movies.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {movies.map((movie) => (
              <ContentCard key={movie.id} {...movie} />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-12">
            Nenhum filme disponível no momento.
          </p>
        )}
      </section>

      {/* Series Section */}
      <section className="container py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Séries em Destaque</h2>
          <Button variant="ghost" className="gap-2" asChild>
            <Link href="/series">
              Ver Todas
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        {seriesLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : series && series.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {series.map((serie) => (
              <ContentCard key={serie.id} {...serie} />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-12">
            Nenhuma série disponível no momento.
          </p>
        )}
      </section>

      {/* Anime Section */}
      <section className="container py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Animes Populares</h2>
          <Button variant="ghost" className="gap-2" asChild>
            <Link href="/anime">
              Ver Todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        {animeLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : anime && anime.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {anime.map((item) => (
              <ContentCard key={item.id} {...item} />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-12">
            Nenhum anime disponível no momento.
          </p>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© 2026 MovieFlix. Todos os direitos reservados.</p>
          <p className="mt-2">
            Conteúdo fornecido por{" "}
            <a
              href="https://www.embedmovies.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              EmbedMovies.org
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
