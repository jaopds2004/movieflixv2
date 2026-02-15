import Navbar from "@/components/Navbar";
import ContentCard from "@/components/ContentCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, Heart } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

export default function Favorites() {
  const { isAuthenticated } = useAuth();

  const { data: favorites, isLoading } = trpc.favorites.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12">
          <div className="flex flex-col items-center justify-center py-20">
            <Heart className="h-16 w-16 text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">Acesse seus Favoritos</h1>
            <p className="text-muted-foreground mb-6">
              Faça login para ver sua lista de favoritos
            </p>
            <Button asChild>
              <a href={getLoginUrl()}>Entrar</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Heart className="h-10 w-10 text-primary" />
            Meus Favoritos
          </h1>
          <p className="mt-2 text-muted-foreground">
            Conteúdos que você marcou como favoritos
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : favorites && favorites.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {favorites.map((fav) =>
              fav.content ? (
                <ContentCard key={fav.id} {...fav.content} />
              ) : null
            )}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Heart className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground mb-2">
              Você ainda não tem favoritos
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Explore nosso catálogo e adicione seus conteúdos preferidos
            </p>
            <Button asChild>
              <Link href="/">
                Explorar Conteúdo
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
