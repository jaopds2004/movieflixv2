import Navbar from "@/components/Navbar";
import ContentCard from "@/components/ContentCard";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

export default function Recommendations() {
  const { isAuthenticated } = useAuth();

  const { data: recommendations, isLoading } =
    trpc.recommendations.getPersonalized.useQuery(undefined, {
      enabled: isAuthenticated,
    });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12">
          <div className="flex flex-col items-center justify-center py-20">
            <Sparkles className="h-16 w-16 text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">
              Acesse suas Recomendações
            </h1>
            <p className="text-muted-foreground mb-6">
              Faça login para ver recomendações personalizadas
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
            <Sparkles className="h-10 w-10 text-primary" />
            Recomendações Personalizadas
          </h1>
          <p className="mt-2 text-muted-foreground">
            Conteúdos selecionados especialmente para você com base em seus
            gostos
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : recommendations && recommendations.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {recommendations.map((content) => (
              <ContentCard key={content.id} {...content} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Sparkles className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground mb-2">
              Ainda não temos recomendações para você
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Assista alguns conteúdos e adicione favoritos para receber
              recomendações personalizadas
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
