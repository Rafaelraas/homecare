import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Star, MapPin, Heart, Search, Filter } from "lucide-react";
import { Link } from "wouter";
import Navbar from "@/components/layout/navbar";
import type { ProfessionalWithUser } from "@shared/schema";

export default function SearchResults() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1] || '');
  
  const [searchLocation, setSearchLocation] = useState(searchParams.get('location') || '');
  const [searchCategory, setSearchCategory] = useState(searchParams.get('category') || '');
  const [page, setPage] = useState(1);

  const { data: professionals = [], isLoading } = useQuery<ProfessionalWithUser[]>({
    queryKey: ["/api/professionals/search", { location: searchLocation, category: searchCategory, page }],
  });

  const categoryLabels: Record<string, string> = {
    cuidador: "Cuidador",
    enfermeiro: "Enfermeiro", 
    fisioterapeuta: "Fisioterapeuta",
    tecnico_enfermagem: "Técnico em Enfermagem",
    terapeuta_ocupacional: "Terapeuta Ocupacional",
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    // The query will automatically refetch due to the queryKey dependency
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Filters */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    type="text"
                    placeholder="Cidade ou CEP"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-location"
                  />
                </div>
                
                <Select value={searchCategory} onValueChange={setSearchCategory}>
                  <SelectTrigger data-testid="select-search-category">
                    <SelectValue placeholder="Categoria Profissional" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todas as categorias</SelectItem>
                    <SelectItem value="cuidador">Cuidador</SelectItem>
                    <SelectItem value="enfermeiro">Enfermeiro</SelectItem>
                    <SelectItem value="fisioterapeuta">Fisioterapeuta</SelectItem>
                    <SelectItem value="tecnico_enfermagem">Técnico em Enfermagem</SelectItem>
                    <SelectItem value="terapeuta_ocupacional">Terapeuta Ocupacional</SelectItem>
                  </SelectContent>
                </Select>

                <Button type="submit" className="w-full" data-testid="button-search">
                  <Search className="mr-2 h-4 w-4" />
                  Buscar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">Profissionais Encontrados</h1>
            <p className="text-muted-foreground">
              {professionals.length} profissionais{searchLocation && ` em ${searchLocation}`}
              {searchCategory && ` na categoria ${categoryLabels[searchCategory]}`}
            </p>
          </div>
          
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filtros
          </Button>
        </div>

        {/* Results Grid */}
        {professionals.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-muted-foreground mb-4">
                <Search className="mx-auto h-12 w-12 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Nenhum profissional encontrado</h3>
                <p>Tente ajustar seus filtros de busca ou expandir a área de localização.</p>
              </div>
              <Button variant="outline" onClick={() => { setSearchLocation(''); setSearchCategory(''); }}>
                Limpar Filtros
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {professionals.map((professional) => (
              <Card key={professional.id} className="shadow-lg hover:shadow-xl transition-shadow" data-testid={`card-professional-${professional.id}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-4 mb-6">
                    <Avatar className="w-16 h-16 border-4 border-primary/20">
                      <AvatarImage src={professional.profileImageUrl || undefined} alt={`${professional.user.firstName} ${professional.user.lastName}`} />
                      <AvatarFallback className="text-lg">
                        {professional.user.firstName[0]}{professional.user.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-bold text-lg" data-testid={`text-name-${professional.id}`}>
                          {professional.user.firstName} {professional.user.lastName}
                        </h3>
                        {professional.verificationStatus === 'approved' && (
                          <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                            <i className="fas fa-check text-xs mr-1"></i>
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground text-sm mb-2" data-testid={`text-category-${professional.id}`}>
                        {categoryLabels[professional.category]}
                      </p>
                      {(professional.avgRating || professional.reviewCount) && (
                        <div className="flex items-center space-x-1 mb-2">
                          <div className="flex text-accent">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`h-3 w-3 ${i < Math.floor(professional.avgRating || 0) ? 'fill-current' : ''}`} />
                            ))}
                          </div>
                          <span className="text-sm font-medium" data-testid={`text-rating-${professional.id}`}>
                            {professional.avgRating?.toFixed(1) || '0.0'}
                          </span>
                          <span className="text-xs text-muted-foreground" data-testid={`text-review-count-${professional.id}`}>
                            ({professional.reviewCount})
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2" data-testid={`text-bio-${professional.id}`}>
                    {professional.bio || "Profissional experiente em cuidados domiciliares."}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">
                      <MapPin className="inline h-4 w-4 mr-1" />
                      <span data-testid={`text-location-${professional.id}`} className="truncate">
                        {professional.address}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-primary" data-testid={`text-rate-${professional.id}`}>
                      R$ {professional.hourlyRate}/h
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Link href={`/professional/${professional.id}`} className="flex-1">
                      <Button className="w-full" data-testid={`button-view-profile-${professional.id}`}>
                        Ver Perfil
                      </Button>
                    </Link>
                    <Button variant="outline" size="icon" data-testid={`button-favorite-${professional.id}`}>
                      <Heart className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
