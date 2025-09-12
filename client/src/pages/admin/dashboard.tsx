import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  UserCheck, 
  CreditCard, 
  TrendingUp, 
  CheckCircle, 
  XCircle,
  Eye,
  Shield 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import type { ProfessionalWithUser, ServiceRequestWithDetails } from "@shared/schema";

interface DashboardStats {
  totalUsers: number;
  verifiedProfessionals: number;
  totalTransactions: number;
  monthlyRevenue: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/dashboard-stats"],
  });

  const { data: pendingProfessionals = [] } = useQuery<ProfessionalWithUser[]>({
    queryKey: ["/api/admin/pending-professionals"],
  });

  const { data: transactions = [] } = useQuery<ServiceRequestWithDetails[]>({
    queryKey: ["/api/admin/transactions"],
  });

  const verifyProfessionalMutation = useMutation({
    mutationFn: async ({ professionalId, status }: { professionalId: string; status: 'approved' | 'rejected' }) => {
      await apiRequest("PATCH", `/api/admin/professional/${professionalId}/verification`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-professionals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard-stats"] });
      toast({
        title: "Status atualizado",
        description: "O status de verificação foi atualizado com sucesso.",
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

  const categoryLabels: Record<string, string> = {
    cuidador: "Cuidador",
    enfermeiro: "Enfermeiro",
    fisioterapeuta: "Fisioterapeuta",
    tecnico_enfermagem: "Técnico em Enfermagem",
    terapeuta_ocupacional: "Terapeuta Ocupacional",
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-4">Acesso Negado</h1>
              <p className="text-muted-foreground">
                Esta página é exclusiva para administradores.
              </p>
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
          <h1 className="text-3xl font-bold mb-2">Painel Administrativo</h1>
          <p className="text-muted-foreground">Gerencie usuários, verificações e transações da plataforma</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Usuários Ativos</p>
                  <p className="text-2xl font-bold" data-testid="text-total-users">
                    {stats?.totalUsers || 0}
                  </p>
                </div>
                <Users className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Profissionais Verificados</p>
                  <p className="text-2xl font-bold" data-testid="text-verified-professionals">
                    {stats?.verifiedProfessionals || 0}
                  </p>
                </div>
                <UserCheck className="h-8 w-8 text-secondary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Transações</p>
                  <p className="text-2xl font-bold" data-testid="text-total-transactions">
                    {stats?.totalTransactions || 0}
                  </p>
                </div>
                <CreditCard className="h-8 w-8 text-accent" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Receita Mensal</p>
                  <p className="text-2xl font-bold" data-testid="text-monthly-revenue">
                    R$ {(stats?.monthlyRevenue || 0).toFixed(2)}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-secondary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="verifications" className="space-y-6">
          <TabsList>
            <TabsTrigger value="verifications" data-testid="tab-verifications">
              Verificações Pendentes ({pendingProfessionals.length})
            </TabsTrigger>
            <TabsTrigger value="transactions" data-testid="tab-transactions">Transações</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Usuários</TabsTrigger>
          </TabsList>

          <TabsContent value="verifications">
            <Card>
              <CardHeader>
                <CardTitle>Verificações de Profissionais Pendentes</CardTitle>
              </CardHeader>
              <CardContent>
                {pendingProfessionals.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <UserCheck className="h-16 w-16 mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">Nenhuma verificação pendente</h3>
                    <p>Todos os profissionais foram verificados.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingProfessionals.map((professional) => (
                      <div 
                        key={professional.id} 
                        className="border border-border rounded-lg p-6"
                        data-testid={`professional-${professional.id}`}
                      >
                        <div className="flex items-start space-x-4">
                          <Avatar className="w-16 h-16">
                            <AvatarImage src={professional.profileImageUrl || undefined} />
                            <AvatarFallback>
                              {professional.user.firstName[0]}{professional.user.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-bold text-lg" data-testid={`text-name-${professional.id}`}>
                                {professional.user.firstName} {professional.user.lastName}
                              </h3>
                              <Badge variant="outline">Pendente</Badge>
                            </div>
                            
                            <p className="text-muted-foreground mb-2" data-testid={`text-category-${professional.id}`}>
                              {categoryLabels[professional.category]}
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                              <div>
                                <span className="font-medium">Email:</span> {professional.user.email}
                              </div>
                              <div>
                                <span className="font-medium">Telefone:</span> {professional.user.phone}
                              </div>
                              <div>
                                <span className="font-medium">CPF:</span> {professional.user.cpf}
                              </div>
                              <div>
                                <span className="font-medium">Taxa/hora:</span> R$ {professional.hourlyRate}
                              </div>
                            </div>
                            
                            {professional.bio && (
                              <div className="mb-4">
                                <span className="font-medium">Biografia:</span>
                                <p className="text-muted-foreground mt-1">{professional.bio}</p>
                              </div>
                            )}
                            
                            <div className="mb-4">
                              <span className="font-medium">Endereço:</span>
                              <p className="text-muted-foreground">{professional.address}</p>
                            </div>
                            
                            {professional.documentsUrl && (
                              <div className="mb-4">
                                <span className="font-medium">Documentos:</span>
                                <p className="text-sm text-muted-foreground">
                                  {JSON.parse(professional.documentsUrl).length} documento(s) enviado(s)
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-border">
                          <Button 
                            variant="outline" 
                            size="sm"
                            data-testid={`button-view-${professional.id}`}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Ver Documentos
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => verifyProfessionalMutation.mutate({ 
                              professionalId: professional.id, 
                              status: 'rejected' 
                            })}
                            disabled={verifyProfessionalMutation.isPending}
                            data-testid={`button-reject-${professional.id}`}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Rejeitar
                          </Button>
                          <Button 
                            size="sm"
                            onClick={() => verifyProfessionalMutation.mutate({ 
                              professionalId: professional.id, 
                              status: 'approved' 
                            })}
                            disabled={verifyProfessionalMutation.isPending}
                            data-testid={`button-approve-${professional.id}`}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Aprovar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transactions">
            <Card>
              <CardHeader>
                <CardTitle>Log de Transações</CardTitle>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <CreditCard className="h-16 w-16 mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">Nenhuma transação encontrada</h3>
                    <p>As transações aparecerão aqui quando houver agendamentos.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {transactions.map((transaction) => (
                      <div 
                        key={transaction.id} 
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            Agendamento #{transaction.id.slice(-8)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(transaction.createdAt).toLocaleDateString('pt-BR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg">
                            R$ {transaction.totalAmount}
                          </p>
                          <Badge 
                            variant={
                              transaction.paymentStatus === 'completed' ? 'default' :
                              transaction.paymentStatus === 'pending' ? 'secondary' : 'destructive'
                            }
                          >
                            {transaction.paymentStatus === 'completed' ? 'Pago' :
                             transaction.paymentStatus === 'pending' ? 'Pendente' : 'Falhado'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>Gestão de Usuários</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="h-16 w-16 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Gestão de Usuários</h3>
                  <p>Esta funcionalidade estará disponível em breve.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
