import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Plus,
  Edit,
  Trash2,
  Film,
  Tv,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import { getLoginUrl } from "@/const";

type ContentType = "movie" | "series" | "anime";

export default function Admin() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [filterType, setFilterType] = useState<ContentType | "all">("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<any>(null);

  const utils = trpc.useUtils();

  const { data: contents, isLoading } = trpc.admin.listContent.useQuery(
    {
      type: filterType === "all" ? undefined : filterType,
      limit: 100,
    },
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const createContent = trpc.admin.createContent.useMutation({
    onSuccess: () => {
      toast.success("Conteúdo criado com sucesso!");
      setIsCreateDialogOpen(false);
      utils.admin.listContent.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao criar conteúdo: ${error.message}`);
    },
  });

  const updateContent = trpc.admin.updateContent.useMutation({
    onSuccess: () => {
      toast.success("Conteúdo atualizado com sucesso!");
      setIsEditDialogOpen(false);
      setEditingContent(null);
      utils.admin.listContent.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar conteúdo: ${error.message}`);
    },
  });

  const deleteContent = trpc.admin.deleteContent.useMutation({
    onSuccess: () => {
      toast.success("Conteúdo excluído com sucesso!");
      utils.admin.listContent.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao excluir conteúdo: ${error.message}`);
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
      title: formData.get("title") as string,
      type: formData.get("type") as ContentType,
      imdbId: formData.get("imdbId") as string || undefined,
      tmdbId: formData.get("tmdbId") as string || undefined,
      description: formData.get("description") as string || undefined,
      posterUrl: formData.get("posterUrl") as string || undefined,
      backdropUrl: formData.get("backdropUrl") as string || undefined,
      releaseYear: formData.get("releaseYear")
        ? parseInt(formData.get("releaseYear") as string)
        : undefined,
      totalSeasons: formData.get("totalSeasons")
        ? parseInt(formData.get("totalSeasons") as string)
        : undefined,
      genres: formData.get("genres") as string || undefined,
    };
    createContent.mutate(data);
  };

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      id: editingContent.id,
      title: formData.get("title") as string || undefined,
      type: formData.get("type") as ContentType || undefined,
      imdbId: formData.get("imdbId") as string || undefined,
      tmdbId: formData.get("tmdbId") as string || undefined,
      description: formData.get("description") as string || undefined,
      posterUrl: formData.get("posterUrl") as string || undefined,
      backdropUrl: formData.get("backdropUrl") as string || undefined,
      releaseYear: formData.get("releaseYear")
        ? parseInt(formData.get("releaseYear") as string)
        : undefined,
      totalSeasons: formData.get("totalSeasons")
        ? parseInt(formData.get("totalSeasons") as string)
        : undefined,
      genres: formData.get("genres") as string || undefined,
    };
    updateContent.mutate(data);
  };

  const handleDelete = (id: number, title: string) => {
    if (confirm(`Tem certeza que deseja excluir "${title}"? Esta ação não pode ser desfeita.`)) {
      deleteContent.mutate({ id });
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "movie":
        return <Film className="h-4 w-4" />;
      case "series":
        return <Tv className="h-4 w-4" />;
      case "anime":
        return <Sparkles className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "movie":
        return "Filme";
      case "series":
        return "Série";
      case "anime":
        return "Anime";
      default:
        return type;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Painel Administrativo</h1>
          <p className="text-muted-foreground">
            Gerencie filmes, séries, animes e banners da plataforma
          </p>
          <div className="mt-4">
            <Button onClick={() => setLocation("/admin/banners")} className="gap-2">
              <Sparkles className="h-4 w-4" />
              Gerenciar Banners
            </Button>
          </div>
        </div>

        {/* Actions Bar */}
        <Card className="p-4 mb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Select
                value={filterType}
                onValueChange={(value) =>
                  setFilterType(value as ContentType | "all")
                }
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="movie">Filmes</SelectItem>
                  <SelectItem value="series">Séries</SelectItem>
                  <SelectItem value="anime">Animes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Adicionar Conteúdo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Adicionar Novo Conteúdo</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="title">Título *</Label>
                      <Input
                        id="title"
                        name="title"
                        required
                        placeholder="Nome do filme/série/anime"
                      />
                    </div>

                    <div>
                      <Label htmlFor="type">Tipo *</Label>
                      <Select name="type" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="movie">Filme</SelectItem>
                          <SelectItem value="series">Série</SelectItem>
                          <SelectItem value="anime">Anime</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="releaseYear">Ano de Lançamento</Label>
                      <Input
                        id="releaseYear"
                        name="releaseYear"
                        type="number"
                        placeholder="2024"
                      />
                    </div>

                    <div>
                      <Label htmlFor="imdbId">IMDB ID</Label>
                      <Input
                        id="imdbId"
                        name="imdbId"
                        placeholder="tt1234567"
                      />
                    </div>

                    <div>
                      <Label htmlFor="tmdbId">TMDB ID</Label>
                      <Input
                        id="tmdbId"
                        name="tmdbId"
                        placeholder="12345"
                      />
                    </div>

                    <div>
                      <Label htmlFor="totalSeasons">
                        Total de Temporadas (Séries/Animes)
                      </Label>
                      <Input
                        id="totalSeasons"
                        name="totalSeasons"
                        type="number"
                        placeholder="1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="genres">Gêneros (JSON Array)</Label>
                      <Input
                        id="genres"
                        name="genres"
                        placeholder='["Ação", "Aventura"]'
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="description">Descrição</Label>
                      <Textarea
                        id="description"
                        name="description"
                        rows={3}
                        placeholder="Sinopse do conteúdo..."
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="posterUrl">URL do Poster</Label>
                      <Input
                        id="posterUrl"
                        name="posterUrl"
                        type="url"
                        placeholder="https://..."
                      />
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="backdropUrl">URL do Backdrop</Label>
                      <Input
                        id="backdropUrl"
                        name="backdropUrl"
                        type="url"
                        placeholder="https://..."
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
                    <Button type="submit" disabled={createContent.isPending}>
                      {createContent.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Criar Conteúdo
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </Card>

        {/* Content Table */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : contents && contents.length > 0 ? (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Ano</TableHead>
                  <TableHead>IDs</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contents.map((content) => (
                  <TableRow key={content.id}>
                    <TableCell className="font-medium">
                      <Link href={`/watch/${content.id}`}>
                        {content.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1">
                        {getTypeIcon(content.type)}
                        {getTypeLabel(content.type)}
                      </Badge>
                    </TableCell>
                    <TableCell>{content.releaseYear || "-"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {content.imdbId && <div>IMDB: {content.imdbId}</div>}
                      {content.tmdbId && <div>TMDB: {content.tmdbId}</div>}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {(content.type === "series" || content.type === "anime") && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setLocation(`/admin/episodes/${content.id}`)}
                          >
                            Episódios
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingContent(content);
                            setIsEditDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(content.id, content.title)}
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
        ) : (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">
              Nenhum conteúdo encontrado. Adicione o primeiro conteúdo!
            </p>
          </Card>
        )}

        {/* Edit Dialog */}
        {editingContent && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Editar Conteúdo</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label htmlFor="edit-title">Título</Label>
                    <Input
                      id="edit-title"
                      name="title"
                      defaultValue={editingContent.title}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-type">Tipo</Label>
                    <Select name="type" defaultValue={editingContent.type}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="movie">Filme</SelectItem>
                        <SelectItem value="series">Série</SelectItem>
                        <SelectItem value="anime">Anime</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="edit-releaseYear">Ano de Lançamento</Label>
                    <Input
                      id="edit-releaseYear"
                      name="releaseYear"
                      type="number"
                      defaultValue={editingContent.releaseYear || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-imdbId">IMDB ID</Label>
                    <Input
                      id="edit-imdbId"
                      name="imdbId"
                      defaultValue={editingContent.imdbId || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-tmdbId">TMDB ID</Label>
                    <Input
                      id="edit-tmdbId"
                      name="tmdbId"
                      defaultValue={editingContent.tmdbId || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-totalSeasons">Total de Temporadas</Label>
                    <Input
                      id="edit-totalSeasons"
                      name="totalSeasons"
                      type="number"
                      defaultValue={editingContent.totalSeasons || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-genres">Gêneros (JSON Array)</Label>
                    <Input
                      id="edit-genres"
                      name="genres"
                      defaultValue={editingContent.genres || ""}
                    />
                  </div>

                  <div className="col-span-2">
                    <Label htmlFor="edit-description">Descrição</Label>
                    <Textarea
                      id="edit-description"
                      name="description"
                      rows={3}
                      defaultValue={editingContent.description || ""}
                    />
                  </div>

                  <div className="col-span-2">
                    <Label htmlFor="edit-posterUrl">URL do Poster</Label>
                    <Input
                      id="edit-posterUrl"
                      name="posterUrl"
                      type="url"
                      defaultValue={editingContent.posterUrl || ""}
                    />
                  </div>

                  <div className="col-span-2">
                    <Label htmlFor="edit-backdropUrl">URL do Backdrop</Label>
                    <Input
                      id="edit-backdropUrl"
                      name="backdropUrl"
                      type="url"
                      defaultValue={editingContent.backdropUrl || ""}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditDialogOpen(false);
                      setEditingContent(null);
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={updateContent.isPending}>
                    {updateContent.isPending && (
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
