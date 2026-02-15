import Navbar from "@/components/Navbar";
import ContentCard from "@/components/ContentCard";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Anime() {
  const [offset, setOffset] = useState(0);
  const limit = 24;

  const { data: anime, isLoading } = trpc.content.getByType.useQuery({
    type: "anime",
    limit,
    offset,
  });

  const handleLoadMore = () => {
    setOffset((prev) => prev + limit);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Animes</h1>
          <p className="mt-2 text-muted-foreground">
            Descubra os melhores animes em alta qualidade
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : anime && anime.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {anime.map((item) => (
                <ContentCard key={item.id} {...item} />
              ))}
            </div>

            {anime.length === limit && (
              <div className="mt-8 flex justify-center">
                <Button onClick={handleLoadMore} size="lg">
                  Carregar Mais
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              Nenhum anime disponível no momento.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
