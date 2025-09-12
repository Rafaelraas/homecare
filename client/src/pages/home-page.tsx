import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Star, MapPin, Heart, Search, Shield, Clock, CreditCard, UserPlus, LogIn, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import type { ProfessionalWithUser } from "@shared/schema";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
});

const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Senhas não coincidem",
  path: ["confirmPassword"],
});

type LoginData = z.infer<typeof loginSchema>;
type RegisterData = z.infer<typeof registerSchema>;

export default function HomePage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [, setLocation] = useLocation();
  const [searchLocation, setSearchLocation] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Get featured professionals
  const { data: professionals = [] } = useQuery<ProfessionalWithUser[]>({
    queryKey: ["/api/professionals/search"],
  });

  const loginForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      cpf: "",
      phone: "",
      role: "client",
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    const params = new URLSearchParams();
    if (searchLocation) params.set('location', searchLocation);
    if (searchCategory) params.set('category', searchCategory);
    setLocation(`/search?${params.toString()}`);
  };

  const onLogin = (data: LoginData) => {
    loginMutation.mutate(data, {
      onSuccess: () => {
        setIsAuthOpen(false);
      },
    });
  };

  const onRegister = (data: RegisterData) => {
    const { confirmPassword, ...registerData } = data;
    registerMutation.mutate(registerData, {
      onSuccess: () => {
        setIsAuthOpen(false);
      },
    });
  };

  const categoryLabels: Record<string, string> = {
    cuidador: "Cuidador",
    enfermeiro: "Enfermeiro",
    fisioterapeuta: "Fisioterapeuta",
    tecnico_enfermagem: "Técnico em Enfermagem",
    terapeuta_ocupacional: "Terapeuta Ocupacional",
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-white/95 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Heart className="h-8 w-8 text-primary mr-2" />
            <span className="text-2xl font-bold">HomeCare</span>
          </div>
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm text-muted-foreground">Olá, {user.firstName}!</span>
                <Button variant="outline" onClick={() => setLocation('/dashboard')} data-testid="button-dashboard">
                  Dashboard
                </Button>
              </>
            ) : (
              <>
                <Dialog open={isAuthOpen} onOpenChange={setIsAuthOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" data-testid="button-login">
                      <LogIn className="mr-2 h-4 w-4" />
                      Entrar
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-center">
                        <div className="flex items-center justify-center mb-2">
                          <Heart className="h-6 w-6 text-primary mr-2" />
                          <span className="text-xl font-bold">HomeCare</span>
                        </div>
                        Bem-vindo
                      </DialogTitle>
                    </DialogHeader>
                    
                    <Tabs defaultValue="login" className="w-full">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="login" data-testid="tab-login">Entrar</TabsTrigger>
                        <TabsTrigger value="register" data-testid="tab-register">Cadastrar</TabsTrigger>
                      </TabsList>

                      <TabsContent value="login" className="mt-4">
                        <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="login-email">Email</Label>
                            <Input
                              id="login-email"
                              type="email"
                              placeholder="seu@email.com"
                              {...loginForm.register("email")}
                              data-testid="input-login-email"
                            />
                            {loginForm.formState.errors.email && (
                              <p className="text-sm text-destructive">
                                {loginForm.formState.errors.email.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="login-password">Senha</Label>
                            <Input
                              id="login-password"
                              type="password"
                              placeholder="Sua senha"
                              {...loginForm.register("password")}
                              data-testid="input-login-password"
                            />
                            {loginForm.formState.errors.password && (
                              <p className="text-sm text-destructive">
                                {loginForm.formState.errors.password.message}
                              </p>
                            )}
                          </div>

                          <Button 
                            type="submit" 
                            className="w-full" 
                            disabled={loginMutation.isPending}
                            data-testid="button-submit-login"
                          >
                            {loginMutation.isPending && (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Entrar
                          </Button>
                        </form>
                      </TabsContent>

                      <TabsContent value="register" className="mt-4">
                        <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="firstName">Nome</Label>
                              <Input
                                id="firstName"
                                placeholder="Seu nome"
                                {...registerForm.register("firstName")}
                                data-testid="input-first-name"
                              />
                              {registerForm.formState.errors.firstName && (
                                <p className="text-sm text-destructive">
                                  {registerForm.formState.errors.firstName.message}
                                </p>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="lastName">Sobrenome</Label>
                              <Input
                                id="lastName"
                                placeholder="Seu sobrenome"
                                {...registerForm.register("lastName")}
                                data-testid="input-last-name"
                              />
                              {registerForm.formState.errors.lastName && (
                                <p className="text-sm text-destructive">
                                  {registerForm.formState.errors.lastName.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                              id="email"
                              type="email"
                              placeholder="seu@email.com"
                              {...registerForm.register("email")}
                              data-testid="input-email"
                            />
                            {registerForm.formState.errors.email && (
                              <p className="text-sm text-destructive">
                                {registerForm.formState.errors.email.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="cpf">CPF</Label>
                            <Input
                              id="cpf"
                              placeholder="000.000.000-00"
                              {...registerForm.register("cpf")}
                              data-testid="input-cpf"
                            />
                            {registerForm.formState.errors.cpf && (
                              <p className="text-sm text-destructive">
                                {registerForm.formState.errors.cpf.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="phone">Telefone</Label>
                            <Input
                              id="phone"
                              placeholder="(11) 99999-9999"
                              {...registerForm.register("phone")}
                              data-testid="input-phone"
                            />
                            {registerForm.formState.errors.phone && (
                              <p className="text-sm text-destructive">
                                {registerForm.formState.errors.phone.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="role">Tipo de Conta</Label>
                            <Select 
                              value={registerForm.watch("role")} 
                              onValueChange={(value) => registerForm.setValue("role", value as any)}
                            >
                              <SelectTrigger data-testid="select-role">
                                <SelectValue placeholder="Selecione o tipo de conta" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="client">Cliente</SelectItem>
                                <SelectItem value="professional">Profissional</SelectItem>
                              </SelectContent>
                            </Select>
                            {registerForm.formState.errors.role && (
                              <p className="text-sm text-destructive">
                                {registerForm.formState.errors.role.message}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="password">Senha</Label>
                              <Input
                                id="password"
                                type="password"
                                placeholder="Sua senha"
                                {...registerForm.register("password")}
                                data-testid="input-password"
                              />
                              {registerForm.formState.errors.password && (
                                <p className="text-sm text-destructive">
                                  {registerForm.formState.errors.password.message}
                                </p>
                              )}
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="confirmPassword">Confirmar Senha</Label>
                              <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="Confirme sua senha"
                                {...registerForm.register("confirmPassword")}
                                data-testid="input-confirm-password"
                              />
                              {registerForm.formState.errors.confirmPassword && (
                                <p className="text-sm text-destructive">
                                  {registerForm.formState.errors.confirmPassword.message}
                                </p>
                              )}
                            </div>
                          </div>

                          <Button 
                            type="submit" 
                            className="w-full" 
                            disabled={registerMutation.isPending}
                            data-testid="button-submit-register"
                          >
                            {registerMutation.isPending && (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Criar Conta
                          </Button>
                        </form>
                      </TabsContent>
                    </Tabs>
                  </DialogContent>
                </Dialog>
                <Button onClick={() => setIsAuthOpen(true)} data-testid="button-register">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Cadastrar
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Hero Section */}
      <section className="hero-gradient py-20 px-4">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Cuidados domiciliares com <span className="text-accent">profissionais verificados</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">
            Conecte-se com enfermeiros, fisioterapeutas, cuidadores e outros profissionais de saúde qualificados para cuidados no conforto de casa
          </p>
          
          {!user && (
            <div className="mb-8">
              <Button 
                size="lg" 
                className="mr-4 text-lg px-8 py-4"
                onClick={() => setIsAuthOpen(true)}
                data-testid="button-cta-register"
              >
                <UserPlus className="mr-2 h-5 w-5" />
                Começar Agora
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="text-lg px-8 py-4 bg-white/90 text-primary hover:bg-white"
                onClick={() => setIsAuthOpen(true)}
                data-testid="button-cta-login"
              >
                <LogIn className="mr-2 h-5 w-5" />
                Já tenho conta
              </Button>
            </div>
          )}
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl p-6 shadow-2xl max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input 
                  id="location-search-input"
                  type="text" 
                  placeholder="Cidade ou CEP"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="pl-12"
                  data-testid="input-location"
                />
              </div>
              <div className="relative">
                <Select value={searchCategory} onValueChange={setSearchCategory}>
                  <SelectTrigger className="pl-12" data-testid="select-category">
                    <Heart className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <SelectValue placeholder="Categoria Profissional" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cuidador">Cuidador</SelectItem>
                    <SelectItem value="enfermeiro">Enfermeiro</SelectItem>
                    <SelectItem value="fisioterapeuta">Fisioterapeuta</SelectItem>
                    <SelectItem value="tecnico_enfermagem">Técnico em Enfermagem</SelectItem>
                    <SelectItem value="terapeuta_ocupacional">Terapeuta Ocupacional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="relative">
                <Input 
                  type="date" 
                  className="pl-12"
                  data-testid="input-date"
                />
                <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full py-4 text-lg font-semibold"
              data-testid="button-search"
            >
              <Search className="mr-2 h-5 w-5" />
              {user ? 'Buscar Profissionais' : 'Entrar e Buscar Profissionais'}
            </Button>
          </form>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 bg-muted">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">100% Verificados</h3>
              <p className="text-muted-foreground text-sm">Todos os profissionais passam por verificação rigorosa de documentos</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="bg-secondary text-secondary-foreground w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Star className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Avaliações Reais</h3>
              <p className="text-muted-foreground text-sm">Sistema transparente de avaliações de outros clientes</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="bg-accent text-accent-foreground w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Disponibilidade 24h</h3>
              <p className="text-muted-foreground text-sm">Profissionais disponíveis para cuidados em qualquer horário</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="bg-primary text-primary-foreground w-16 h-16 rounded-full flex items-center justify-center mb-4">
                <CreditCard className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Pagamento Seguro</h3>
              <p className="text-muted-foreground text-sm">Pagamento protegido via cartão ou PIX</p>
            </div>
          </div>
        </div>
      </section>

      {/* Nearby Professionals by Location */}
      <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Profissionais na Sua Região</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Encontre profissionais de saúde verificados perto de você
            </p>
          </div>

          {/* Location-based Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">150+</div>
              <p className="text-muted-foreground">Profissionais em São Paulo</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">85+</div>
              <p className="text-muted-foreground">Profissionais no Rio de Janeiro</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">60+</div>
              <p className="text-muted-foreground">Profissionais em Belo Horizonte</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">40+</div>
              <p className="text-muted-foreground">Profissionais em Brasília</p>
            </div>
          </div>

          <div className="text-center mb-16">
            <h3 className="text-2xl font-bold mb-4">Profissionais Destacados</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Conheça alguns dos nossos profissionais mais bem avaliados em cada região
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {professionals.slice(0, 6).map((professional) => (
              <Card key={professional.id} className="shadow-lg hover:shadow-xl transition-shadow" data-testid={`card-professional-${professional.id}`}>
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-4 mb-6">
                    <Avatar className="w-20 h-20 border-4 border-primary/20">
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
                            Verificado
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
                              <Star key={i} className={`h-4 w-4 ${i < Math.floor(professional.avgRating || 0) ? 'fill-current' : ''}`} />
                            ))}
                          </div>
                          <span className="text-sm font-medium" data-testid={`text-rating-${professional.id}`}>
                            {professional.avgRating?.toFixed(1) || '0.0'}
                          </span>
                          <span className="text-xs text-muted-foreground" data-testid={`text-review-count-${professional.id}`}>
                            ({professional.reviewCount} avaliações)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-muted-foreground text-sm mb-4" data-testid={`text-bio-${professional.id}`}>
                    {professional.bio || "Profissional experiente em cuidados domiciliares."}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">
                      <MapPin className="inline h-4 w-4 mr-1" />
                      <span data-testid={`text-location-${professional.id}`}>
                        {professional.address}
                      </span>
                    </div>
                    <div className="text-lg font-bold text-primary" data-testid={`text-rate-${professional.id}`}>
                      R$ {professional.hourlyRate}/hora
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

          {/* Location-based Search CTA */}
          <div className="text-center mt-16">
            <div className="bg-primary/5 rounded-2xl p-8 max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold mb-4">Não encontrou profissionais na sua região?</h3>
              <p className="text-muted-foreground mb-6">
                Digite sua cidade ou CEP na busca acima e encontre profissionais de saúde qualificados perto de você
              </p>
              <Button 
                size="lg" 
                onClick={() => {
                  const searchElement = document.getElementById('location-search-input');
                  if (searchElement) {
                    searchElement.scrollIntoView({ behavior: 'smooth' });
                    searchElement.focus();
                  }
                }}
                data-testid="button-search-location"
              >
                <MapPin className="mr-2 h-5 w-5" />
                Buscar na Minha Região
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Como Funciona</h2>
            <p className="text-xl text-muted-foreground">Simples, seguro e eficiente</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="bg-primary text-primary-foreground w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold">1</span>
              </div>
              <h3 className="text-2xl font-bold mb-4">Busque e Compare</h3>
              <p className="text-muted-foreground">
                Encontre profissionais verificados na sua região. Compare perfis, avaliações e preços.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-secondary text-secondary-foreground w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold">2</span>
              </div>
              <h3 className="text-2xl font-bold mb-4">Agende o Serviço</h3>
              <p className="text-muted-foreground">
                Selecione datas, horários e duração. O profissional confirma sua disponibilidade.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-accent text-accent-foreground w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold">3</span>
              </div>
              <h3 className="text-2xl font-bold mb-4">Receba o Cuidado</h3>
              <p className="text-muted-foreground">
                Pague de forma segura e receba o atendimento. Avalie após o serviço.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center mb-4">
                <i className="fas fa-heartbeat text-primary text-2xl mr-2"></i>
                <span className="text-2xl font-bold">HomeCare</span>
              </div>
              <p className="text-background/70 mb-4">
                Conectando profissionais de saúde qualificados com pessoas que precisam de cuidados domiciliares.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4">Para Clientes</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Como Funciona</Link></li>
                <li><Link href="/search" className="text-background/70 hover:text-background transition-colors">Buscar Profissionais</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Segurança e Confiança</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Central de Ajuda</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4">Para Profissionais</h3>
              <ul className="space-y-2">
                <li><Link href="/professional-setup" className="text-background/70 hover:text-background transition-colors">Cadastre-se</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Como Ganhar Dinheiro</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Recursos</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Comunidade</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4">Empresa</h3>
              <ul className="space-y-2">
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Sobre Nós</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Carreiras</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Imprensa</Link></li>
                <li><Link href="#" className="text-background/70 hover:text-background transition-colors">Contato</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-background/20 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-background/70 text-sm mb-4 md:mb-0">
                © 2024 HomeCare. Todos os direitos reservados.
              </div>
              <div className="flex space-x-6 text-sm">
                <Link href="#" className="text-background/70 hover:text-background transition-colors">Termos de Uso</Link>
                <Link href="#" className="text-background/70 hover:text-background transition-colors">Política de Privacidade</Link>
                <Link href="#" className="text-background/70 hover:text-background transition-colors">Cookies</Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
