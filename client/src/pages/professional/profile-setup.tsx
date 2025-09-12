import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { FileUpload } from "@/components/ui/file-upload";
import Navbar from "@/components/layout/navbar";
import { User, FileText, Clock, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import type { Professional, Availability } from "@shared/schema";

const profileSchema = z.object({
  category: z.enum(["cuidador", "enfermeiro", "fisioterapeuta", "tecnico_enfermagem", "terapeuta_ocupacional"]),
  bio: z.string().min(50, "Biografia deve ter pelo menos 50 caracteres"),
  hourlyRate: z.string().min(1, "Taxa por hora é obrigatória"),
  address: z.string().min(10, "Endereço deve ser completo"),
  pixKey: z.string().min(1, "Chave PIX é obrigatória"),
});

const availabilitySchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string(),
  endTime: z.string(),
});

type ProfileData = z.infer<typeof profileSchema>;
type AvailabilityData = z.infer<typeof availabilitySchema>;

export default function ProfessionalProfileSetup() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [currentTab, setCurrentTab] = useState("profile");

  const { data: existingProfile } = useQuery<Professional>({
    queryKey: ["/api/professional/profile"],
    retry: false,
  });

  const { data: availability = [] } = useQuery<Availability[]>({
    queryKey: ["/api/professional/availability"],
    enabled: !!existingProfile,
  });

  const profileForm = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      category: existingProfile?.category || "cuidador",
      bio: existingProfile?.bio || "",
      hourlyRate: existingProfile?.hourlyRate || "",
      address: existingProfile?.address || "",
      pixKey: existingProfile?.pixKey || "",
    },
  });

  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilityData[]>(
    availability.length > 0 ? availability : []
  );

  const createProfileMutation = useMutation({
    mutationFn: async (data: ProfileData & { documents?: File[] }) => {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'documents') {
          formData.append(key, value as string);
        }
      });

      if (uploadedFiles.length > 0) {
        uploadedFiles.forEach((file) => {
          formData.append('documents', file);
        });
      }

      const response = await fetch("/api/professional/profile", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professional/profile"] });
      toast({
        title: "Perfil criado com sucesso!",
        description: "Seu perfil está sendo analisado pela equipe.",
      });
      setCurrentTab("availability");
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar perfil",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createAvailabilityMutation = useMutation({
    mutationFn: async (data: AvailabilityData) => {
      const response = await apiRequest("POST", "/api/professional/availability", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professional/availability"] });
      toast({
        title: "Horário adicionado!",
        description: "Sua disponibilidade foi atualizada.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao adicionar horário",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (user?.role !== 'professional') {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <h1 className="text-2xl font-bold mb-4">Acesso Negado</h1>
              <p className="text-muted-foreground">
                Esta página é exclusiva para profissionais de saúde.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const onSubmitProfile = (data: ProfileData) => {
    createProfileMutation.mutate({ ...data, documents: uploadedFiles });
  };

  const addAvailabilitySlot = (data: AvailabilityData) => {
    createAvailabilityMutation.mutate(data);
  };

  const categoryLabels: Record<string, string> = {
    cuidador: "Cuidador",
    enfermeiro: "Enfermeiro",
    fisioterapeuta: "Fisioterapeuta",
    tecnico_enfermagem: "Técnico em Enfermagem",
    terapeuta_ocupacional: "Terapeuta Ocupacional",
  };

  const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Configuração de Perfil Profissional</h1>
          <p className="text-muted-foreground">
            Complete seu perfil para começar a receber solicitações de clientes
          </p>
        </div>

        <Tabs value={currentTab} onValueChange={setCurrentTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile" data-testid="tab-profile">
              <User className="h-4 w-4 mr-2" />
              Perfil
            </TabsTrigger>
            <TabsTrigger value="documents" disabled={!existingProfile} data-testid="tab-documents">
              <FileText className="h-4 w-4 mr-2" />
              Documentos
            </TabsTrigger>
            <TabsTrigger value="availability" disabled={!existingProfile} data-testid="tab-availability">
              <Clock className="h-4 w-4 mr-2" />
              Horários
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Informações Básicas</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={profileForm.handleSubmit(onSubmitProfile)} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="category">Categoria Profissional</Label>
                    <Select 
                      value={profileForm.watch("category")} 
                      onValueChange={(value) => profileForm.setValue("category", value as any)}
                    >
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Selecione sua categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cuidador">Cuidador</SelectItem>
                        <SelectItem value="enfermeiro">Enfermeiro</SelectItem>
                        <SelectItem value="fisioterapeuta">Fisioterapeuta</SelectItem>
                        <SelectItem value="tecnico_enfermagem">Técnico em Enfermagem</SelectItem>
                        <SelectItem value="terapeuta_ocupacional">Terapeuta Ocupacional</SelectItem>
                      </SelectContent>
                    </Select>
                    {profileForm.formState.errors.category && (
                      <p className="text-sm text-destructive">
                        {profileForm.formState.errors.category.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Biografia Profissional</Label>
                    <Textarea
                      id="bio"
                      placeholder="Conte sobre sua experiência, especialidades e diferenciações..."
                      rows={6}
                      {...profileForm.register("bio")}
                      data-testid="textarea-bio"
                    />
                    {profileForm.formState.errors.bio && (
                      <p className="text-sm text-destructive">
                        {profileForm.formState.errors.bio.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="hourlyRate">Taxa por Hora (R$)</Label>
                      <Input
                        id="hourlyRate"
                        type="number"
                        step="0.01"
                        placeholder="85.00"
                        {...profileForm.register("hourlyRate")}
                        data-testid="input-hourly-rate"
                      />
                      {profileForm.formState.errors.hourlyRate && (
                        <p className="text-sm text-destructive">
                          {profileForm.formState.errors.hourlyRate.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="pixKey">Chave PIX</Label>
                      <Input
                        id="pixKey"
                        placeholder="Sua chave PIX para recebimentos"
                        {...profileForm.register("pixKey")}
                        data-testid="input-pix-key"
                      />
                      {profileForm.formState.errors.pixKey && (
                        <p className="text-sm text-destructive">
                          {profileForm.formState.errors.pixKey.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Endereço de Atendimento</Label>
                    <Input
                      id="address"
                      placeholder="Rua, número, bairro, cidade, CEP"
                      {...profileForm.register("address")}
                      data-testid="input-address"
                    />
                    {profileForm.formState.errors.address && (
                      <p className="text-sm text-destructive">
                        {profileForm.formState.errors.address.message}
                      </p>
                    )}
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={createProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {createProfileMutation.isPending ? "Salvando..." : "Salvar Perfil"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents">
            <Card>
              <CardHeader>
                <CardTitle>Documentos de Verificação</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    Faça o upload dos seguintes documentos para verificação:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Diploma ou certificado profissional</li>
                    <li>Registro no conselho profissional (COREN, CREFITO, etc.)</li>
                    <li>Documento de identidade</li>
                    <li>Certificados de cursos adicionais (opcional)</li>
                  </ul>
                </div>

                <FileUpload
                  onFilesChange={setUploadedFiles}
                  acceptedTypes={[".pdf", ".jpg", ".jpeg", ".png"]}
                  maxFiles={5}
                  maxSize={5 * 1024 * 1024} // 5MB
                />

                {existingProfile?.verificationStatus === 'pending' && (
                  <div className="bg-accent/10 border border-accent rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-5 w-5 text-accent" />
                      <span className="font-medium">Verificação em Andamento</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Seus documentos estão sendo analisados. Você receberá uma notificação em até 48 horas.
                    </p>
                  </div>
                )}

                {existingProfile?.verificationStatus === 'approved' && (
                  <div className="bg-secondary/10 border border-secondary rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-secondary" />
                      <span className="font-medium">Perfil Verificado</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Seu perfil foi verificado com sucesso! Você já pode receber solicitações de clientes.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="availability">
            <Card>
              <CardHeader>
                <CardTitle>Horários de Disponibilidade</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Select onValueChange={() => {/* handle day selection */}}>
                    <SelectTrigger>
                      <SelectValue placeholder="Dia da semana" />
                    </SelectTrigger>
                    <SelectContent>
                      {dayNames.map((day, index) => (
                        <SelectItem key={index} value={index.toString()}>
                          {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Input type="time" placeholder="Início" />
                  <Input type="time" placeholder="Fim" />
                </div>

                <Button data-testid="button-add-availability">
                  Adicionar Horário
                </Button>

                {availability.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Horários Configurados:</h4>
                    {availability.map((slot, index) => (
                      <div key={index} className="flex justify-between items-center p-2 border rounded">
                        <span>{dayNames[slot.dayOfWeek]}</span>
                        <span>{slot.startTime} - {slot.endTime}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {existingProfile && (
          <div className="mt-8 text-center">
            <Button onClick={() => setLocation('/professional-dashboard')} data-testid="button-go-dashboard">
              Ir para Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
