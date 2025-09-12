import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Star, MapPin, Clock, Phone, Mail, Calendar, Shield } from "lucide-react";
import { Link } from "wouter";
import Navbar from "@/components/layout/navbar";
import StarRating from "@/components/ui/star-rating";
import type { ProfessionalWithUser, Review } from "@shared/schema";

export default function ProfessionalProfile() {
  const params = useParams();
  const professionalId = params.id;

  const { data: professional, isLoading } = useQuery<ProfessionalWithUser>({
    queryKey: ["/api/professional", professionalId],
  });

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ["/api/professional", professionalId, "reviews"],
    enabled: !!professionalId,
  });

  const categoryLabels: Record<string, string> = {
    cuidador: "Cuidador",
    enfermeiro: "Enfermeiro",
    fisioterapeuta: "Fisioterapeuta", 
    tecnico_enfermagem: "Técnico em Enfermagem",
    terapeuta_ocupacional: "Terapeuta Ocupacional",
  };

  const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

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

  if (!professional) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <h1 className="text-2xl font-bold mb-4">Profissional não encontrado</h1>
              <p className="text-muted-foreground mb-4">
                O profissional que você está procurando não foi encontrado ou não está mais disponível.
              </p>
              <Link href="/search">
                <Button>Voltar à Busca</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-6">
                  <Avatar className="w-32 h-32 border-4 border-primary/20">
                    <AvatarImage 
                      src={professional.profileImageUrl || undefined} 
                      alt={`${professional.user.firstName} ${professional.user.lastName}`} 
                    />
                    <AvatarFallback className="text-2xl">
                      {professional.user.firstName[0]}{professional.user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h1 className="text-3xl font-bold" data-testid="text-professional-name">
                        {professional.user.firstName} {professional.user.lastName}
                      </h1>
                      {professional.verificationStatus === 'approved' && (
                        <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                          <Shield className="h-3 w-3 mr-1" />
                          Verificado
                        </Badge>
                      )}
                    </div>
                    
                    <p className="text-xl text-muted-foreground mb-4" data-testid="text-professional-category">
                      {categoryLabels[professional.category]}
                    </p>
                    
                    {(professional.avgRating || professional.reviewCount) && (
                      <div className="flex items-center space-x-2 mb-4">
                        <StarRating rating={professional.avgRating || 0} readonly />
                        <span className="font-medium" data-testid="text-avg-rating">
                          {professional.avgRating?.toFixed(1) || '0.0'}
                        </span>
                        <span className="text-muted-foreground" data-testid="text-review-count">
                          ({professional.reviewCount} avaliações)
                        </span>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-4 text-muted-foreground">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span data-testid="text-professional-address">{professional.address}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="h-4 w-4 mr-1" />
                        <span data-testid="text-professional-phone">{professional.user.phone}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* About */}
            <Card>
              <CardHeader>
                <CardTitle>Sobre</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed" data-testid="text-professional-bio">
                  {professional.bio || "Este profissional ainda não adicionou uma biografia."}
                </p>
              </CardContent>
            </Card>

            {/* Availability */}
            <Card>
              <CardHeader>
                <CardTitle>Disponibilidade</CardTitle>
              </CardHeader>
              <CardContent>
                {professional.availability && professional.availability.length > 0 ? (
                  <div className="space-y-3">
                    {professional.availability.map((slot) => (
                      <div key={slot.id} className="flex justify-between items-center py-2 border-b border-border last:border-b-0">
                        <span className="font-medium">{dayNames[slot.dayOfWeek]}</span>
                        <span className="text-muted-foreground">
                          {slot.startTime} - {slot.endTime}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Horários de disponibilidade não informados.</p>
                )}
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>Avaliações ({reviews.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.slice(0, 5).map((review) => (
                      <div key={review.id} className="border-b border-border last:border-b-0 pb-4 last:pb-0">
                        <div className="flex items-center justify-between mb-2">
                          <StarRating rating={review.rating} readonly size="sm" />
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground">{review.comment}</p>
                        )}
                      </div>
                    ))}
                    {reviews.length > 5 && (
                      <Button variant="outline" className="w-full">
                        Ver todas as avaliações
                      </Button>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Ainda não há avaliações para este profissional.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Booking Sidebar */}
          <div className="space-y-6">
            <Card className="sticky top-24">
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <div className="text-3xl font-bold text-primary mb-2" data-testid="text-hourly-rate">
                    R$ {professional.hourlyRate}
                  </div>
                  <div className="text-muted-foreground">por hora</div>
                </div>
                
                <Separator className="my-6" />
                
                <div className="space-y-4">
                  <Link href={`/booking/${professional.id}`} className="block">
                    <Button className="w-full text-lg py-6" data-testid="button-book-service">
                      <Calendar className="mr-2 h-5 w-5" />
                      Agendar Serviço
                    </Button>
                  </Link>
                  
                  <Button variant="outline" className="w-full" data-testid="button-contact">
                    <Mail className="mr-2 h-4 w-4" />
                    Entrar em Contato
                  </Button>
                </div>
                
                <Separator className="my-6" />
                
                <div className="space-y-3 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <Shield className="h-4 w-4 mr-2" />
                    <span>Profissional verificado</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>Resposta rápida</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Star className="h-4 w-4 mr-2" />
                    <span>Bem avaliado</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
