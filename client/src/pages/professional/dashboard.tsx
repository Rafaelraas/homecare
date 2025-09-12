import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, DollarSign, Star, CheckCircle, XCircle, User, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import type { ServiceRequestWithDetails, Professional } from "@shared/schema";

export default function ProfessionalDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: profile } = useQuery<Professional>({
    queryKey: ["/api/professional/profile"],
  });

  const { data: requests = [] } = useQuery<ServiceRequestWithDetails[]>({
    queryKey: ["/api/professional/requests"],
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: string }) => {
      await apiRequest("PATCH", `/api/professional/request/${requestId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professional/requests"] });
      toast({
        title: "Status atualizado",
        description: "O status da solicitação foi atualizado com sucesso.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const activeRequests = requests.filter(r => ['accepted', 'in_progress'].includes(r.status));
  const completedRequests = requests.filter(r => r.status === 'completed');

  const totalEarnings = completedRequests.reduce((sum, request) => {
    return sum + parseFloat(request.professionalAmount);
  }, 0);

  const avgRating = 4.8; // This would come from reviews calculation

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-4">Perfil Profissional Não Encontrado</h1>
              <p className="text-muted-foreground mb-4">
                Você precisa completar seu perfil profissional para acessar o dashboard.
              </p>
              <Link href="/professional-setup">
                <Button>Configurar Perfil</Button>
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
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard Profissional</h1>
          <p className="text-muted-foreground">Gerencie seus agendamentos e acompanhe suas estatísticas</p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Solicitações Pendentes</p>
                  <p className="text-2xl font-bold" data-testid="text-pending-count">{pendingRequests.length}</p>
                </div>
                <Clock className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Serviços Ativos</p>
                  <p className="text-2xl font-bold" data-testid="text-active-count">{activeRequests.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Ganhos Totais</p>
                  <p className="text-2xl font-bold" data-testid="text-total-earnings">R$ {totalEarnings.toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avaliação Média</p>
                  <p className="text-2xl font-bold" data-testid="text-avg-rating">{avgRating.toFixed(1)}</p>
                </div>
                <Star className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Status */}
        {profile.verificationStatus === 'pending' && (
          <Card className="mb-8 border-accent">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <AlertCircle className="h-8 w-8 text-accent" />
                <div>
                  <h3 className="font-bold">Verificação em Andamento</h3>
                  <p className="text-muted-foreground">
                    Seu perfil está sendo analisado pela equipe. Isso pode levar até 48 horas.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList>
            <TabsTrigger value="requests" data-testid="tab-requests">Solicitações</TabsTrigger>
            <TabsTrigger value="schedule" data-testid="tab-schedule">Agenda</TabsTrigger>
            <TabsTrigger value="earnings" data-testid="tab-earnings">Ganhos</TabsTrigger>
          </TabsList>

          <TabsContent value="requests" className="space-y-6">
            {/* Pending Requests */}
            <Card>
              <CardHeader>
                <CardTitle>Solicitações Pendentes ({pendingRequests.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {pendingRequests.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Nenhuma solicitação pendente no momento.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {pendingRequests.map((request) => (
                      <div 
                        key={request.id} 
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                        data-testid={`request-${request.id}`}
                      >
                        <div className="flex items-center space-x-4">
                          <Avatar>
                            <AvatarFallback>
                              {request.client.firstName[0]}{request.client.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium" data-testid={`text-client-name-${request.id}`}>
                              {request.client.firstName} {request.client.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground" data-testid={`text-request-details-${request.id}`}>
                              {request.totalHours}h total • R$ {request.professionalAmount}
                            </p>
                            <p className="text-xs text-muted-foreground" data-testid={`text-request-dates-${request.id}`}>
                              {new Date(request.startDate).toLocaleDateString('pt-BR')} - {new Date(request.endDate).toLocaleDateString('pt-BR')}
                            </p>
                            {request.notes && (
                              <p className="text-xs text-muted-foreground mt-1">
                                "{request.notes}"
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            onClick={() => updateRequestMutation.mutate({ requestId: request.id, status: 'accepted' })}
                            disabled={updateRequestMutation.isPending}
                            data-testid={`button-accept-${request.id}`}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Aceitar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => updateRequestMutation.mutate({ requestId: request.id, status: 'rejected' })}
                            disabled={updateRequestMutation.isPending}
                            data-testid={`button-reject-${request.id}`}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Recusar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Active Services */}
            <Card>
              <CardHeader>
                <CardTitle>Serviços Ativos ({activeRequests.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {activeRequests.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Nenhum serviço ativo no momento.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {activeRequests.map((request) => (
                      <div 
                        key={request.id} 
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <Avatar>
                            <AvatarFallback>
                              {request.client.firstName[0]}{request.client.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">
                              {request.client.firstName} {request.client.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {request.totalHours}h total • R$ {request.professionalAmount}
                            </p>
                            <Badge variant={request.status === 'accepted' ? 'default' : 'secondary'}>
                              {request.status === 'accepted' ? 'Aceito' : 'Em Andamento'}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          {request.status === 'accepted' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => updateRequestMutation.mutate({ requestId: request.id, status: 'in_progress' })}
                            >
                              Iniciar Serviço
                            </Button>
                          )}
                          {request.status === 'in_progress' && (
                            <Button 
                              size="sm" 
                              onClick={() => updateRequestMutation.mutate({ requestId: request.id, status: 'completed' })}
                            >
                              Concluir
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule">
            <Card>
              <CardHeader>
                <CardTitle>Minha Agenda</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="h-16 w-16 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Agenda em desenvolvimento</h3>
                  <p>Em breve você poderá visualizar e gerenciar sua agenda aqui.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="earnings">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Ganhos</CardTitle>
                </CardHeader>
                <CardContent>
                  {completedRequests.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      Ainda não há serviços concluídos.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {completedRequests.map((request) => (
                        <div key={request.id} className="flex justify-between items-center py-2 border-b border-border">
                          <div>
                            <p className="font-medium">
                              {request.client.firstName} {request.client.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(request.createdAt).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-secondary">
                              R$ {request.professionalAmount}
                            </p>
                            <Badge variant="secondary">Concluído</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Resumo Financeiro</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total de Ganhos:</span>
                      <span className="font-bold">R$ {totalEarnings.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Serviços Concluídos:</span>
                      <span className="font-bold">{completedRequests.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ticket Médio:</span>
                      <span className="font-bold">
                        R$ {completedRequests.length > 0 ? (totalEarnings / completedRequests.length).toFixed(2) : '0.00'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
