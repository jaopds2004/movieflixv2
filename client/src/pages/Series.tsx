import Navbar from "@/components/Navbar";
import ContentCard from "@/components/ContentCard";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Series() {
  const [offset, setOffset] = useState(0);
  const limit = 24;

  const { data: series, isLoading } = trpc.content.getByType.useQuery({
    type: "series",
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
          <h1 className="text-4xl font-bold">Séries</h1>
          <p className="mt-2 text-muted-foreground">
            Assista às melhores séries em alta qualidade
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : series && series.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {series.map((serie) => (
                <ContentCard key={serie.id} {...serie} />
              ))}
            </div>

            {series.length === limit && (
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
              Nenhuma série disponível no momento.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
