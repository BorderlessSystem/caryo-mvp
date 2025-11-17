import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { TICKET_CATEGORIES, TICKET_STATUS } from "@/const";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Ticket } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function PassengerSupport() {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  const { data: tickets, refetch } = trpc.support.getMyTickets.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: rideHistory } = trpc.passenger.getRideHistory.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const [formData, setFormData] = useState({
    rideCode: '',
    category: 'other' as 'payment_dispute' | 'misconduct' | 'other',
    description: '',
  });

  const createTicket = trpc.support.createTicket.useMutation({
    onSuccess: (data) => {
      toast.success(`Ticket ${data.ticketCode} criado com sucesso!`);
      setFormData({ rideCode: '', category: 'other', description: '' });
      setShowCreateForm(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createTicket.mutate(formData);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-500';
      case 'in_analysis': return 'bg-yellow-500';
      case 'resolved': return 'bg-green-500';
      case 'banned': return 'bg-red-500';
      case 'forwarded_authorities': return 'bg-purple-500';
      default: return 'bg-gray-500';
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

      <div className="container py-8 max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold mb-2">{t('nav.support')}</h2>
            <p className="text-muted-foreground">Abra tickets de suporte e acompanhe suas solicitações</p>
          </div>
          <Button onClick={() => setShowCreateForm(!showCreateForm)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Ticket
          </Button>
        </div>

        {showCreateForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Criar Ticket de Suporte</CardTitle>
              <CardDescription>
                Descreva o problema relacionado a uma corrida específica
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="rideCode">Código da Corrida *</Label>
                  <Select
                    value={formData.rideCode}
                    onValueChange={(value) => setFormData({ ...formData, rideCode: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma corrida" />
                    </SelectTrigger>
                    <SelectContent>
                      {rideHistory?.map((ride) => (
                        <SelectItem key={ride.id} value={ride.rideCode}>
                          {ride.rideCode} - {ride.destinationAddress.substring(0, 50)}...
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Categoria *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="payment_dispute">
                        {TICKET_CATEGORIES.payment_dispute}
                      </SelectItem>
                      <SelectItem value="misconduct">
                        {TICKET_CATEGORIES.misconduct}
                      </SelectItem>
                      <SelectItem value="other">
                        {TICKET_CATEGORIES.other}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Descreva o problema em detalhes..."
                    rows={5}
                    required
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={createTicket.isPending}
                    className="flex-1"
                  >
                    {createTicket.isPending ? t('common.loading') : 'Criar Ticket'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Meus Tickets</h3>
          {tickets && tickets.length > 0 ? (
            tickets.map((ticket) => (
              <Card key={ticket.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Ticket className="h-5 w-5" />
                        {ticket.ticketCode}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {ticket.createdAt && format(new Date(ticket.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(ticket.status)}>
                      {TICKET_STATUS[ticket.status as keyof typeof TICKET_STATUS]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <p className="text-sm font-medium">Categoria</p>
                    <p className="text-sm text-muted-foreground">
                      {TICKET_CATEGORIES[ticket.category as keyof typeof TICKET_CATEGORIES]}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Descrição</p>
                    <p className="text-sm text-muted-foreground">{ticket.description}</p>
                  </div>
                  {ticket.adminNotes && (
                    <div className="pt-2 border-t">
                      <p className="text-sm font-medium">Resposta do Suporte</p>
                      <p className="text-sm text-muted-foreground">{ticket.adminNotes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Você não tem tickets de suporte abertos</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
