import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2, Bell, Check } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLoginUrl } from "@/const";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Notifications() {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const { data: notifications, isLoading } = trpc.notifications.list.useQuery(
    { limit: 50 },
    { enabled: isAuthenticated }
  );

  const markAsRead = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
    },
  });

  const handleMarkAsRead = (id: number) => {
    markAsRead.mutate({ id });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12">
          <div className="flex flex-col items-center justify-center py-20">
            <Bell className="h-16 w-16 text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">Acesse suas Notificações</h1>
            <p className="text-muted-foreground mb-6">
              Faça login para ver suas notificações
            </p>
            <Button asChild>
              <a href={getLoginUrl()}>Entrar</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const typeLabels = {
    new_content: "Novo Conteúdo",
    new_episode: "Novo Episódio",
    recommendation: "Recomendação",
  };

  const typeColors = {
    new_content: "default",
    new_episode: "secondary",
    recommendation: "outline",
  } as const;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Bell className="h-10 w-10 text-primary" />
            Notificações
          </h1>
          <p className="mt-2 text-muted-foreground">
            Fique por dentro das novidades
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-4 max-w-3xl">
            {notifications.map((notification) => (
              <Card
                key={notification.id}
                className={`p-4 transition-colors ${
                  notification.isRead === 0
                    ? "bg-accent/50 border-primary/20"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={typeColors[notification.type]}>
                        {typeLabels[notification.type]}
                      </Badge>
                      {notification.isRead === 0 && (
                        <Badge variant="destructive" className="text-xs">
                          Novo
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-semibold mb-1">
                      {notification.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(
                        new Date(notification.createdAt),
                        { addSuffix: true, locale: ptBR }
                      )}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    {notification.isRead === 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleMarkAsRead(notification.id)}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                    {notification.contentId && (
                      <Button size="sm" asChild>
                        <Link href={`/watch/${notification.contentId}`}>
                          Ver
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Bell className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground mb-2">
              Você não tem notificações
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Quando houver novidades, você será notificado aqui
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
