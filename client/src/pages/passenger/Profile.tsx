import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { PAYMENT_METHODS } from "@/const";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function PassengerProfile() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  const { data: profile, refetch } = trpc.passenger.getProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const [formData, setFormData] = useState({
    cpf: profile?.cpf || '',
    phone: profile?.phone || '',
    paymentMethod: profile?.paymentMethod || 'pix',
    termsAccepted: profile?.termsAccepted || false,
  });

  const createProfile = trpc.passenger.createProfile.useMutation({
    onSuccess: () => {
      toast.success('Perfil criado com sucesso!');
      refetch();
      setLocation('/passenger');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateProfile = trpc.passenger.updateProfile.useMutation({
    onSuccess: () => {
      toast.success('Perfil atualizado com sucesso!');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!profile) {
      if (!formData.termsAccepted) {
        toast.error('Você precisa aceitar os termos de uso');
        return;
      }
      createProfile.mutate({
        cpf: formData.cpf,
        phone: formData.phone,
        paymentMethod: formData.paymentMethod as any,
        termsAccepted: formData.termsAccepted,
      });
    } else {
      updateProfile.mutate({
        phone: formData.phone,
        paymentMethod: formData.paymentMethod as any,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/passenger')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-primary">Caryo</h1>
        </div>
      </header>

      <div className="container py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>{profile ? 'Editar Perfil' : 'Completar Cadastro'}</CardTitle>
            <CardDescription>
              {profile ? 'Atualize suas informações' : 'Complete seu cadastro para solicitar corridas'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">{t('profile.name')}</Label>
                <Input
                  id="name"
                  value={user?.name || ''}
                  disabled
                  className="bg-muted"
                />
                <p className="text-sm text-muted-foreground">
                  Nome vinculado à sua conta
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t('profile.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="bg-muted"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cpf">{t('profile.cpf')} *</Label>
                <Input
                  id="cpf"
                  value={formData.cpf}
                  onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                  placeholder="000.000.000-00"
                  required
                  disabled={!!profile}
                  className={profile ? 'bg-muted' : ''}
                />
                {profile && (
                  <p className="text-sm text-muted-foreground">
                    CPF não pode ser alterado
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">{t('profile.phone')} *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(00) 00000-0000"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod">{t('payment.method')} *</Label>
                <Select
                  value={formData.paymentMethod}
                  onValueChange={(value) => setFormData({ ...formData, paymentMethod: value as 'pix' | 'cash' | 'card' })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!profile && (
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="terms"
                    checked={formData.termsAccepted}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, termsAccepted: checked as boolean })
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <label
                      htmlFor="terms"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Aceito os Termos de Uso e Política de Privacidade *
                    </label>
                    <p className="text-sm text-muted-foreground">
                      Você concorda com nossos Termos de Serviço e Política de Privacidade.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation('/passenger')}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={createProfile.isPending || updateProfile.isPending}
                  className="flex-1"
                >
                  {createProfile.isPending || updateProfile.isPending
                    ? t('common.loading')
                    : profile
                    ? t('common.save')
                    : 'Criar Perfil'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
