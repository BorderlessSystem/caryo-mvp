import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { SUBSCRIPTION_STATUS } from "@/const";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, CreditCard, CheckCircle2, AlertCircle, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function DriverSubscription() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  const { data: profile, refetch } = trpc.driver.getProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Payment history will be implemented later
  const payments: any[] = [];

  const activateSubscription = trpc.driver.updateProfile.useMutation({
    onSuccess: () => {
      toast.success('Assinatura ativada com sucesso!');
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const handleActivate = () => {
    toast.info('Funcionalidade de pagamento será implementada em breve');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'expired': return 'bg-red-500';
      case 'cancelled': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/driver')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-green-600">Caryo</h1>
        </div>
      </header>

      <div className="container py-8 max-w-4xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Gerenciar Assinatura</h2>
          <p className="text-muted-foreground">Mantenha sua assinatura ativa para aceitar corridas</p>
        </div>

        {/* Current Status */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Status da Assinatura</CardTitle>
                <CardDescription>Assinatura mensal de R$ 200,00</CardDescription>
              </div>
              {profile?.subscriptionStatus && (
                <Badge className={getStatusColor(profile.subscriptionStatus)}>
                  {SUBSCRIPTION_STATUS[profile.subscriptionStatus]}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile?.subscriptionStatus === 'active' && profile.subscriptionExpiresAt && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Assinatura Ativa</AlertTitle>
                <AlertDescription>
                  Sua assinatura está ativa até{' '}
                  {format(new Date(profile.subscriptionExpiresAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                </AlertDescription>
              </Alert>
            )}

            {profile?.subscriptionStatus === 'expired' && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Assinatura Expirada</AlertTitle>
                <AlertDescription>
                  Sua assinatura expirou. Renove para continuar aceitando corridas.
                </AlertDescription>
              </Alert>
            )}

            {(!profile?.subscriptionStatus || profile.subscriptionStatus === 'inactive') && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Assinatura Inativa</AlertTitle>
                <AlertDescription>
                  Você precisa ativar sua assinatura para começar a aceitar corridas.
                </AlertDescription>
              </Alert>
            )}

            <div className="pt-4">
              {profile?.subscriptionStatus !== 'active' && (
                <Button
                  onClick={handleActivate}
                  disabled={activateSubscription.isPending}
                  className="w-full sm:w-auto"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  {activateSubscription.isPending ? t('common.loading') : 'Ativar Assinatura - R$ 200,00/mês'}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Subscription Benefits */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Benefícios da Assinatura</CardTitle>
            <CardDescription>O que você ganha com a assinatura mensal</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">100% do valor das corridas</p>
                  <p className="text-sm text-muted-foreground">
                    Sem comissões. Todo o valor pago pelo passageiro é seu.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Corridas ilimitadas</p>
                  <p className="text-sm text-muted-foreground">
                    Aceite quantas corridas quiser sem custo adicional.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Suporte dedicado</p>
                  <p className="text-sm text-muted-foreground">
                    Sistema completo de resolução de conflitos e suporte.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Previsibilidade de custos</p>
                  <p className="text-sm text-muted-foreground">
                    Apenas R$ 200,00 por mês. Sem surpresas.
                  </p>
                </div>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle>Histórico de Pagamentos</CardTitle>
            <CardDescription>Seus pagamentos de assinatura</CardDescription>
          </CardHeader>
          <CardContent>
            {payments && payments.length > 0 ? (
              <div className="space-y-3">
                {payments.map((payment: any) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">
                          {payment.paidAt && format(new Date(payment.paidAt), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Referente a {payment.referenceMonth}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">R$ {(payment.amount / 100).toFixed(2)}</p>
                      <Badge variant="outline" className="bg-green-50">Pago</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                Nenhum pagamento registrado ainda
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
