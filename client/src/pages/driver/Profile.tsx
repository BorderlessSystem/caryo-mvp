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
import { ArrowLeft, Upload } from "lucide-react";

export default function DriverProfile() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  
  const { data: profile, refetch } = trpc.driver.getProfile.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const [formData, setFormData] = useState({
    cpf: profile?.cpf || '',
    phone: profile?.phone || '',
    cnh: profile?.cnh || '',
    carBrand: profile?.carBrand || '',
    carModel: profile?.carModel || '',
    carPlate: profile?.carPlate || '',
    carColor: profile?.carColor || '',
    carYear: profile?.carYear || new Date().getFullYear(),
    paymentMethod: profile?.paymentMethod || 'pix',
    termsAccepted: profile?.termsAccepted || false,
  });

  const createProfile = trpc.driver.createProfile.useMutation({
    onSuccess: () => {
      toast.success('Perfil criado com sucesso!');
      refetch();
      setLocation('/driver');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateProfile = trpc.driver.updateProfile.useMutation({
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
        cnh: formData.cnh,
        carBrand: formData.carBrand,
        carModel: formData.carModel,
        carPlate: formData.carPlate,
        carColor: formData.carColor,
        carYear: formData.carYear,
        paymentMethod: formData.paymentMethod as any,
        termsAccepted: formData.termsAccepted,
      });
    } else {
      updateProfile.mutate({
        phone: formData.phone,
        carBrand: formData.carBrand,
        carModel: formData.carModel,
        carPlate: formData.carPlate,
        carColor: formData.carColor,
        carYear: formData.carYear,
        paymentMethod: formData.paymentMethod as any,
      });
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

      <div className="container py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>{profile ? 'Editar Perfil' : 'Completar Cadastro de Motorista'}</CardTitle>
            <CardDescription>
              {profile ? 'Atualize suas informações' : 'Complete seu cadastro para começar a aceitar corridas'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Informações Pessoais</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="name">{t('profile.name')}</Label>
                  <Input
                    id="name"
                    value={user?.name || ''}
                    disabled
                    className="bg-muted"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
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
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cnh">{t('profile.cnh')} *</Label>
                    <Input
                      id="cnh"
                      value={formData.cnh}
                      onChange={(e) => setFormData({ ...formData, cnh: e.target.value })}
                      placeholder="00000000000"
                      required
                      disabled={!!profile}
                      className={profile ? 'bg-muted' : ''}
                    />
                  </div>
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
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Informações do Veículo</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="carBrand">Marca</Label>
                    <Input
                      id="carBrand"
                      value={formData.carBrand}
                      onChange={(e) => setFormData({ ...formData, carBrand: e.target.value })}
                      placeholder="Ex: Toyota"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="carModel">Modelo</Label>
                    <Input
                      id="carModel"
                      value={formData.carModel}
                      onChange={(e) => setFormData({ ...formData, carModel: e.target.value })}
                      placeholder="Ex: Corolla"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="carPlate">Placa</Label>
                    <Input
                      id="carPlate"
                      value={formData.carPlate}
                      onChange={(e) => setFormData({ ...formData, carPlate: e.target.value })}
                      placeholder="ABC-1234"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="carYear">Ano</Label>
                    <Input
                      id="carYear"
                      type="number"
                      value={formData.carYear}
                      onChange={(e) => setFormData({ ...formData, carYear: parseInt(e.target.value) })}
                      placeholder="2024"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="carColor">Cor</Label>
                  <Input
                    id="carColor"
                    value={formData.carColor}
                    onChange={(e) => setFormData({ ...formData, carColor: e.target.value })}
                    placeholder="Ex: Prata"
                  />
                </div>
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

              {profile?.documentUrl && (
                <div className="space-y-2">
                  <Label>Documentos Enviados</Label>
                  <div className="flex items-center gap-2 p-3 border rounded-md bg-muted">
                    <Upload className="h-4 w-4" />
                    <span className="text-sm">Documentos verificados</span>
                  </div>
                </div>
              )}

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
                  onClick={() => setLocation('/driver')}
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
