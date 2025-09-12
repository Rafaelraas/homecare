import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Calendar, Clock, CreditCard, Users, AlertCircle, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import type { ProfessionalWithUser, ServiceRequest } from "@shared/schema";
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

const bookingSchema = z.object({
  startDate: z.string().min(1, "Data de início é obrigatória"),
  endDate: z.string().min(1, "Data de fim é obrigatória"),
  hoursPerDay: z.number().min(1).max(8, "Máximo de 8 horas por dia"),
  notes: z.string().optional(),
});

type BookingData = z.infer<typeof bookingSchema>;

function PaymentForm({ 
  serviceRequest, 
  onPaymentSuccess 
}: { 
  serviceRequest: ServiceRequest; 
  onPaymentSuccess: () => void; 
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      // Create payment intent
      const response = await apiRequest("POST", "/api/create-payment-intent", {
        serviceRequestId: serviceRequest.id,
      });
      const { clientSecret } = await response.json();

      // Confirm payment
      const { error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement)!,
        }
      });

      if (error) {
        toast({
          title: "Erro no pagamento",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Pagamento realizado com sucesso!",
          description: "Seu agendamento foi confirmado.",
        });
        onPaymentSuccess();
      }
    } catch (error: any) {
      toast({
        title: "Erro no pagamento",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 border border-input rounded-lg">
        <CardElement 
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
            },
          }}
        />
      </div>
      
      <Button 
        type="submit" 
        className="w-full" 
        disabled={!stripe || isProcessing}
        data-testid="button-confirm-payment"
      >
        {isProcessing ? "Processando..." : `Pagar R$ ${serviceRequest.totalAmount}`}
      </Button>
    </form>
  );
}

export default function BookingPage() {
  const params = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<'booking' | 'payment' | 'success'>('booking');
  const [serviceRequest, setServiceRequest] = useState<ServiceRequest | null>(null);

  const professionalId = params.professionalId;

  const { data: professional, isLoading } = useQuery<ProfessionalWithUser>({
    queryKey: ["/api/professional", professionalId],
  });

  const form = useForm<BookingData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
      hoursPerDay: 6,
      notes: "",
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: BookingData & { professionalId: string }) => {
      const response = await apiRequest("POST", "/api/service-request", data);
      return await response.json();
    },
    onSuccess: (data) => {
      setServiceRequest(data);
      setStep('payment');
      toast({
        title: "Agendamento criado!",
        description: "Agora realize o pagamento para confirmar.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar agendamento",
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

  const onSubmit = (data: BookingData) => {
    if (!professionalId) return;
    
    bookingMutation.mutate({
      ...data,
      professionalId,
      hoursPerDay: Number(data.hoursPerDay),
    });
  };

  const calculateTotal = () => {
    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');
    const hoursPerDay = form.watch('hoursPerDay');
    
    if (!startDate || !endDate || !professional) return null;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const totalHours = days * hoursPerDay;
    const hourlyRate = parseFloat(professional.hourlyRate);
    const totalAmount = totalHours * hourlyRate;
    const platformFee = totalAmount * 0.20;
    
    return {
      days,
      totalHours,
      hourlyRate,
      totalAmount,
      platformFee,
    };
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

  if (!professional) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <h1 className="text-2xl font-bold mb-4">Profissional não encontrado</h1>
              <Link href="/search">
                <Button>Voltar à Busca</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-check text-2xl text-secondary-foreground"></i>
              </div>
              <h1 className="text-3xl font-bold mb-4">Agendamento Confirmado!</h1>
              <p className="text-muted-foreground mb-6">
                Seu agendamento foi realizado com sucesso. O profissional entrará em contato em breve.
              </p>
              <div className="space-y-2">
                <Button onClick={() => setLocation('/')} className="mr-4">
                  Ir para Home
                </Button>
                <Button variant="outline" onClick={() => setLocation('/client/requests')}>
                  Ver Meus Agendamentos
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const total = calculateTotal();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href={`/professional/${professionalId}`}>
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <div className="ml-4">
            <h1 className="text-3xl font-bold">
              {step === 'booking' ? 'Agendar Serviço' : 'Pagamento'}
            </h1>
            <p className="text-muted-foreground">
              {step === 'booking' 
                ? 'Preencha os detalhes do seu agendamento'
                : 'Confirme o pagamento para finalizar'
              }
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {step === 'booking' ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calendar className="h-5 w-5 mr-2" />
                    Detalhes do Agendamento
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startDate">Data de Início</Label>
                        <Input
                          id="startDate"
                          type="date"
                          {...form.register("startDate")}
                          data-testid="input-start-date"
                        />
                        {form.formState.errors.startDate && (
                          <p className="text-sm text-destructive">
                            {form.formState.errors.startDate.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="endDate">Data de Fim</Label>
                        <Input
                          id="endDate"
                          type="date"
                          {...form.register("endDate")}
                          data-testid="input-end-date"
                        />
                        {form.formState.errors.endDate && (
                          <p className="text-sm text-destructive">
                            {form.formState.errors.endDate.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hoursPerDay">Horas por Dia</Label>
                      <Select 
                        value={form.watch('hoursPerDay')?.toString()} 
                        onValueChange={(value) => form.setValue('hoursPerDay', parseInt(value))}
                      >
                        <SelectTrigger data-testid="select-hours-per-day">
                          <SelectValue placeholder="Selecione as horas por dia" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((hours) => (
                            <SelectItem key={hours} value={hours.toString()}>
                              {hours} {hours === 1 ? 'hora' : 'horas'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-sm text-muted-foreground">
                        <AlertCircle className="h-4 w-4 inline mr-1" />
                        Máximo de 8 horas por dia por profissional
                      </p>
                      {form.formState.errors.hoursPerDay && (
                        <p className="text-sm text-destructive">
                          {form.formState.errors.hoursPerDay.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Observações (Opcional)</Label>
                      <Textarea
                        id="notes"
                        placeholder="Descreva suas necessidades específicas, condições médicas relevantes, etc."
                        rows={4}
                        {...form.register("notes")}
                        data-testid="textarea-notes"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={bookingMutation.isPending || !total}
                      data-testid="button-create-booking"
                    >
                      {bookingMutation.isPending ? "Criando..." : "Continuar para Pagamento"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="h-5 w-5 mr-2" />
                    Pagamento
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Elements stripe={stripePromise}>
                    <PaymentForm 
                      serviceRequest={serviceRequest!}
                      onPaymentSuccess={() => setStep('success')}
                    />
                  </Elements>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Professional Info */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4 mb-4">
                  <Avatar className="w-16 h-16 border-2 border-primary/20">
                    <AvatarImage src={professional.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {professional.user.firstName[0]}{professional.user.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg" data-testid="text-professional-name">
                      {professional.user.firstName} {professional.user.lastName}
                    </h3>
                    <p className="text-muted-foreground" data-testid="text-professional-category">
                      {categoryLabels[professional.category]}
                    </p>
                    <p className="text-primary font-bold" data-testid="text-professional-rate">
                      R$ {professional.hourlyRate}/hora
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cost Breakdown */}
            {total && (
              <Card>
                <CardHeader>
                  <CardTitle>Resumo do Serviço</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Duração:</span>
                      <span data-testid="text-duration">{total.days} dias × {form.watch('hoursPerDay')}h = {total.totalHours}h</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Valor por hora:</span>
                      <span data-testid="text-hourly-rate">R$ {total.hourlyRate.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span data-testid="text-subtotal">R$ {total.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Taxa da plataforma (20%):</span>
                      <span data-testid="text-platform-fee">R$ {total.platformFee.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total:</span>
                      <span data-testid="text-total">R$ {total.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
