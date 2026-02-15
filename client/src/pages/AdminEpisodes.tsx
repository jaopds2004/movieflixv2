import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function AdminEpisodes() {
  const [match, params] = useRoute("/admin/episodes/:id");
  const contentId = params?.id ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingEpisode, setEditingEpisode] = useState<any>(null);

  const utils = trpc.useUtils();

  const { data: content } = trpc.content.getById.useQuery(
    { id: contentId },
    { enabled: contentId > 0 }
  );

  const { data: episodes, isLoading } = trpc.admin.listEpisodes.useQuery(
    { contentId },
    { enabled: isAuthenticated && user?.role === "admin" && contentId > 0 }
  );

  const createEpisode = trpc.admin.createEpisode.useMutation({
    onSuccess: () => {
      toast.success("Episódio criado com sucesso!");
      setIsCreateDialogOpen(false);
      utils.admin.listEpisodes.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao criar episódio: ${error.message}`);
    },
  });

  const updateEpisode = trpc.admin.updateEpisode.useMutation({
    onSuccess: () => {
      toast.success("Episódio atualizado com sucesso!");
      setIsEditDialogOpen(false);
      setEditingEpisode(null);
      utils.admin.listEpisodes.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar episódio: ${error.message}`);
    },
  });

  const deleteEpisode = trpc.admin.deleteEpisode.useMutation({
    onSuccess: () => {
      toast.success("Episódio excluído com sucesso!");
      utils.admin.listEpisodes.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao excluir episódio: ${error.message}`);
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold mb-2">Acesso Restrito</h1>
            <p className="text-muted-foreground mb-6">
              Faça login para acessar o painel administrativo
            </p>
            <Button asChild>
              <a href={getLoginUrl()}>Entrar</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container py-12">
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-bold mb-2">Acesso Negado</h1>
            <p className="text-muted-foreground mb-6">
              Você não tem permissão para acessar esta página
            </p>
            <Button onClick={() => setLocation("/")}>
              Voltar para Início
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleCreateSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      contentId,
      season: parseInt(formData.get("season") as string),
      episode: parseInt(formData.get("episode") as string),
      title: formData.get("title") as string || undefined,
      description: formData.get("description") as string || undefined,
      duration: formData.get("duration")
        ? parseInt(formData.get("duration") as string)
        : undefined,
    };
    createEpisode.mutate(data);
  };

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      id: editingEpisode.id,
      title: formData.get("title") as string || undefined,
      description: formData.get("description") as string || undefined,
      duration: formData.get("duration")
        ? parseInt(formData.get("duration") as string)
        : undefined,
    };
    updateEpisode.mutate(data);
  };

  const handleDelete = (id: number, title: string) => {
    if (confirm(`Tem certeza que deseja excluir "${title}"? Esta ação não pode ser desfeita.`)) {
      deleteEpisode.mutate({ id });
    }
  };

  // Group episodes by season
  const episodesBySeason = episodes?.reduce((acc, ep) => {
    if (!acc[ep.season]) {
      acc[ep.season] = [];
    }
    acc[ep.season].push(ep);
    return acc;
  }, {} as Record<number, typeof episodes>);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-12">
        <div className="mb-8">
          <Button
            variant="ghost"
            className="gap-2 mb-4"
            onClick={() => setLocation("/admin")}
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para Painel Admin
          </Button>

          <h1 className="text-4xl font-bold mb-2">
            Gerenciar Episódios
            {content && <span className="text-primary"> - {content.title}</span>}
          </h1>
          <p className="text-muted-foreground">
            Adicione e gerencie episódios para esta {content?.type === "series" ? "série" : "anime"}
          </p>
        </div>

        {/* Actions Bar */}
        <Card className="p-4 mb-6">
          <div className="flex items-center justify-end">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Adicionar Episódio
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-xl">
                <DialogHeader>
                  <DialogTitle>Adicionar Novo Episódio</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="season">Temporada *</Label>
                      <Input
                        id="season"
                        name="season"
                        type="number"
                        required
                        min="1"
                        placeholder="1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="episode">Episódio *</Label>
                      <Input
                        id="episode"
                        name="episode"
                        type="number"
                        required
                        min="1"
                        placeholder="1"
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="title">Título</Label>
                      <Input
                        id="title"
                        name="title"
                        placeholder="Nome do episódio (opcional)"
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="description">Descrição</Label>
                      <Textarea
                        id="description"
                        name="description"
                        rows={3}
                        placeholder="Sinopse do episódio..."
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="duration">Duração (minutos)</Label>
                      <Input
                        id="duration"
                        name="duration"
                        type="number"
                        placeholder="45"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={createEpisode.isPending}>
                      {createEpisode.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Criar Episódio
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </Card>

        {/* Episodes List */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : episodes && episodes.length > 0 ? (
          <div className="space-y-6">
            {Object.keys(episodesBySeason || {})
              .sort((a, b) => parseInt(a) - parseInt(b))
              .map((season) => (
                <Card key={season}>
                  <div className="p-4 border-b">
                    <h2 className="text-xl font-semibold">
                      Temporada {season}
                      <Badge variant="secondary" className="ml-2">
                        {episodesBySeason![parseInt(season)].length} episódios
                      </Badge>
                    </h2>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Episódio</TableHead>
                        <TableHead>Título</TableHead>
                        <TableHead>Duração</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {episodesBySeason![parseInt(season)]
                        .sort((a, b) => a.episode - b.episode)
                        .map((ep) => (
                          <TableRow key={ep.id}>
                            <TableCell className="font-medium">
                              {ep.episode}
                            </TableCell>
                            <TableCell>
                              {ep.title || `Episódio ${ep.episode}`}
                            </TableCell>
                            <TableCell>
                              {ep.duration ? `${ep.duration} min` : "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setEditingEpisode(ep);
                                    setIsEditDialogOpen(true);
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() =>
                                    handleDelete(
                                      ep.id,
                                      ep.title || `Episódio ${ep.episode}`
                                    )
                                  }
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </Card>
              ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">
              Nenhum episódio cadastrado. Adicione o primeiro episódio!
            </p>
          </Card>
        )}

        {/* Edit Dialog */}
        {editingEpisode && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>
                  Editar Episódio - T{editingEpisode.season} E{editingEpisode.episode}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-title">Título</Label>
                    <Input
                      id="edit-title"
                      name="title"
                      defaultValue={editingEpisode.title || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-description">Descrição</Label>
                    <Textarea
                      id="edit-description"
                      name="description"
                      rows={3}
                      defaultValue={editingEpisode.description || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-duration">Duração (minutos)</Label>
                    <Input
                      id="edit-duration"
                      name="duration"
                      type="number"
                      defaultValue={editingEpisode.duration || ""}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditDialogOpen(false);
                      setEditingEpisode(null);
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={updateEpisode.isPending}>
                    {updateEpisode.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Salvar Alterações
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
