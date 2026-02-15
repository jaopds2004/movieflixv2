import { useState } from "react";
import Navbar from "@/components/Navbar";
import ContentCard from "@/components/ContentCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Search as SearchIcon, Loader2 } from "lucide-react";

export default function Search() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"movie" | "series" | "anime" | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<
    "movie" | "series" | "anime" | undefined
  >();

  const { data: results, isLoading } = trpc.content.search.useQuery(
    { query: searchQuery, type: searchType },
    { enabled: searchQuery.length > 0 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchQuery(query.trim());
      setSearchType(type);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-6">Buscar Conteúdo</h1>

          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Digite o título, IMDB ID ou TMDB ID..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-12 text-lg"
                />
              </div>
              <Select
                value={type || "all"}
                onValueChange={(value) =>
                  setType(value === "all" ? undefined : (value as any))
                }
              >
                <SelectTrigger className="w-[180px] h-12">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="movie">Filmes</SelectItem>
                  <SelectItem value="series">Séries</SelectItem>
                  <SelectItem value="anime">Animes</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" size="lg" className="gap-2">
                <SearchIcon className="h-5 w-5" />
                Buscar
              </Button>
            </div>
          </form>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : results && results.length > 0 ? (
          <>
            <p className="mb-6 text-muted-foreground">
              {results.length} resultado{results.length !== 1 ? "s" : ""}{" "}
              encontrado{results.length !== 1 ? "s" : ""}
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {results.map((content) => (
                <ContentCard key={content.id} {...content} />
              ))}
            </div>
          </>
        ) : searchQuery ? (
          <div className="py-12 text-center">
            <SearchIcon className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground">
              Nenhum resultado encontrado para "{searchQuery}"
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Tente buscar com outros termos ou verifique a ortografia
            </p>
          </div>
        ) : (
          <div className="py-12 text-center">
            <SearchIcon className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-xl text-muted-foreground">
              Digite algo para começar a buscar
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
