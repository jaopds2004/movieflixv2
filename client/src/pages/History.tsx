import Navbar from "@/components/Navbar";
import ContentCard from "@/components/ContentCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, Clock } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Badge } from "@/components/ui/badge";

export default function History() {
  const { isAuthenticated } = useAuth();

  const { data: history, isLoading } = trpc.watchHistory.list.useQuery(
    { limit: 50 },
    { enabled: isAuthenticated }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12">
          <div className="flex flex-col items-center justify-center py-20">
            <Clock className="h-16 w-16 text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">Acesse seu Histórico</h1>
            <p className="text-muted-foreground mb-6">
              Faça login para ver seu histórico de visualização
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
            <Clock className="h-10 w-10 text-primary" />
            Histórico de Visualização
          </h1>
          <p className="mt-2 text-muted-foreground">
            Continue assistindo de onde parou
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : history && history.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {history.map((item) =>
              item.content ? (
                <div key={item.id} className="relative">
                  <ContentCard {...item.content} />
                  {item.progress !== null && item.progress > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                  {(item.season !== null || item.episode !== null) && (
                    <Badge className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm">
                      T{item.season} E{item.episode}
                    </Badge>
                  )}
                </div>
              ) : null
            )}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Clock className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground mb-2">
              Seu histórico está vazio
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Comece a assistir para criar seu histórico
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
