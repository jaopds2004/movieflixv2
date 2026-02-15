import { useState } from "react";
import { useLocation } from "wouter";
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
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function AdminBanners() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);

  const utils = trpc.useUtils();

  const { data: banners, isLoading } = trpc.admin.listBanners.useQuery(
    { includeInactive: true },
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const createBanner = trpc.admin.createBanner.useMutation({
    onSuccess: () => {
      toast.success("Banner criado com sucesso!");
      setIsCreateDialogOpen(false);
      utils.admin.listBanners.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao criar banner: ${error.message}`);
    },
  });

  const updateBanner = trpc.admin.updateBanner.useMutation({
    onSuccess: () => {
      toast.success("Banner atualizado com sucesso!");
      setIsEditDialogOpen(false);
      setEditingBanner(null);
      utils.admin.listBanners.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar banner: ${error.message}`);
    },
  });

  const deleteBanner = trpc.admin.deleteBanner.useMutation({
    onSuccess: () => {
      toast.success("Banner excluído com sucesso!");
      utils.admin.listBanners.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao excluir banner: ${error.message}`);
    },
  });

  const toggleStatus = trpc.admin.toggleBannerStatus.useMutation({
    onSuccess: () => {
      toast.success("Status do banner atualizado!");
      utils.admin.listBanners.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar status: ${error.message}`);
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
      description: formData.get("description") as string || undefined,
      youtubeTrailerUrl: formData.get("youtubeTrailerUrl") as string,
      backdropUrl: formData.get("backdropUrl") as string || undefined,
      displayOrder: formData.get("displayOrder")
        ? parseInt(formData.get("displayOrder") as string)
        : 0,
      isActive: formData.get("isActive") === "on" ? 1 : 0,
    };
    createBanner.mutate(data);
  };

  const handleEditSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      id: editingBanner.id,
      title: formData.get("title") as string || undefined,
      description: formData.get("description") as string || undefined,
      youtubeTrailerUrl: formData.get("youtubeTrailerUrl") as string || undefined,
      backdropUrl: formData.get("backdropUrl") as string || undefined,
      displayOrder: formData.get("displayOrder")
        ? parseInt(formData.get("displayOrder") as string)
        : undefined,
      isActive: formData.get("isActive") === "on" ? 1 : 0,
    };
    updateBanner.mutate(data);
  };

  const handleDelete = (id: number, title: string) => {
    if (confirm(`Tem certeza que deseja excluir o banner "${title}"? Esta ação não pode ser desfeita.`)) {
      deleteBanner.mutate({ id });
    }
  };

  const handleToggleStatus = (id: number, currentStatus: number) => {
    toggleStatus.mutate({ id, isActive: currentStatus === 1 ? 0 : 1 });
  };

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

          <h1 className="text-4xl font-bold mb-2">Gerenciar Banners</h1>
          <p className="text-muted-foreground">
            Crie e gerencie banners com trailers para a página inicial
          </p>
        </div>

        {/* Actions Bar */}
        <Card className="p-4 mb-6">
          <div className="flex items-center justify-end">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Adicionar Banner
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Adicionar Novo Banner</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateSubmit} className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Título *</Label>
                      <Input
                        id="title"
                        name="title"
                        required
                        placeholder="Nome do banner"
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Descrição</Label>
                      <Textarea
                        id="description"
                        name="description"
                        rows={3}
                        placeholder="Descrição do conteúdo..."
                      />
                    </div>

                    <div>
                      <Label htmlFor="youtubeTrailerUrl">URL do Trailer (YouTube) *</Label>
                      <Input
                        id="youtubeTrailerUrl"
                        name="youtubeTrailerUrl"
                        type="url"
                        required
                        placeholder="https://www.youtube.com/watch?v=..."
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Cole o link completo do vídeo do YouTube
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="backdropUrl">URL da Imagem de Fundo</Label>
                      <Input
                        id="backdropUrl"
                        name="backdropUrl"
                        type="url"
                        placeholder="https://..."
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Imagem de alta resolução para o fundo do banner
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="displayOrder">Ordem de Exibição</Label>
                      <Input
                        id="displayOrder"
                        name="displayOrder"
                        type="number"
                        defaultValue="0"
                        placeholder="0"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Números maiores aparecem primeiro
                      </p>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch id="isActive" name="isActive" defaultChecked />
                      <Label htmlFor="isActive">Banner Ativo</Label>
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
                    <Button type="submit" disabled={createBanner.isPending}>
                      {createBanner.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Criar Banner
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </Card>

        {/* Banners Table */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : banners && banners.length > 0 ? (
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ordem</TableHead>
                  <TableHead>Trailer</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {banners.map((banner) => (
                  <TableRow key={banner.id}>
                    <TableCell className="font-medium">
                      {banner.title}
                    </TableCell>
                    <TableCell>
                      <Badge variant={banner.isActive === 1 ? "default" : "secondary"}>
                        {banner.isActive === 1 ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell>{banner.displayOrder}</TableCell>
                    <TableCell>
                      <a
                        href={banner.youtubeTrailerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm"
                      >
                        Ver no YouTube
                      </a>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleStatus(banner.id, banner.isActive)}
                          title={banner.isActive === 1 ? "Desativar" : "Ativar"}
                        >
                          {banner.isActive === 1 ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingBanner(banner);
                            setIsEditDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(banner.id, banner.title)}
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
              Nenhum banner cadastrado. Adicione o primeiro banner!
            </p>
          </Card>
        )}

        {/* Edit Dialog */}
        {editingBanner && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Editar Banner</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-title">Título</Label>
                    <Input
                      id="edit-title"
                      name="title"
                      defaultValue={editingBanner.title}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-description">Descrição</Label>
                    <Textarea
                      id="edit-description"
                      name="description"
                      rows={3}
                      defaultValue={editingBanner.description || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-youtubeTrailerUrl">URL do Trailer (YouTube)</Label>
                    <Input
                      id="edit-youtubeTrailerUrl"
                      name="youtubeTrailerUrl"
                      type="url"
                      defaultValue={editingBanner.youtubeTrailerUrl}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-backdropUrl">URL da Imagem de Fundo</Label>
                    <Input
                      id="edit-backdropUrl"
                      name="backdropUrl"
                      type="url"
                      defaultValue={editingBanner.backdropUrl || ""}
                    />
                  </div>

                  <div>
                    <Label htmlFor="edit-displayOrder">Ordem de Exibição</Label>
                    <Input
                      id="edit-displayOrder"
                      name="displayOrder"
                      type="number"
                      defaultValue={editingBanner.displayOrder}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="edit-isActive"
                      name="isActive"
                      defaultChecked={editingBanner.isActive === 1}
                    />
                    <Label htmlFor="edit-isActive">Banner Ativo</Label>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditDialogOpen(false);
                      setEditingBanner(null);
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={updateBanner.isPending}>
                    {updateBanner.isPending && (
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
