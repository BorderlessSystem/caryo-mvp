import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { TICKET_CATEGORIES, TICKET_STATUS } from "@/const";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, Ticket, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminTickets() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [newStatus, setNewStatus] = useState<string>('');
  
  const { data: tickets, refetch } = trpc.admin.getAllTickets.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === 'admin',
  });

  const updateTicket = trpc.admin.updateTicketStatus.useMutation({
    onSuccess: () => {
      toast.success('Ticket atualizado com sucesso!');
      setSelectedTicket(null);
      setAdminNotes('');
      setNewStatus('');
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleUpdateTicket = () => {
    if (!selectedTicket) return;
    
    updateTicket.mutate({
      ticketCode: selectedTicket.ticketCode,
      status: newStatus as any,
      adminNotes: adminNotes || undefined,
    });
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

  const getPriorityBadge = (category: string) => {
    if (category === 'misconduct') {
      return <Badge variant="destructive">Alta Prioridade</Badge>;
    }
    if (category === 'payment_dispute') {
      return <Badge className="bg-orange-500">Média Prioridade</Badge>;
    }
    return <Badge variant="outline">Normal</Badge>;
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Acesso Negado</CardTitle>
            <CardDescription>Você não tem permissão para acessar esta página</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container flex h-16 items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/admin')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-2xl font-bold text-gray-600">Caryo</h1>
        </div>
      </header>

      <div className="container py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Gerenciar Tickets de Suporte</h2>
          <p className="text-muted-foreground">Analise e resolva tickets de suporte dos usuários</p>
        </div>

        {tickets && tickets.length > 0 ? (
          <div className="grid gap-4">
            {tickets.map((ticket) => (
              <Card key={ticket.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Ticket className="h-5 w-5" />
                          {ticket.ticketCode}
                        </CardTitle>
                        {getPriorityBadge(ticket.category)}
                      </div>
                      <CardDescription>
                        Aberto em {ticket.createdAt && format(new Date(ticket.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(ticket.status)}>
                      {TICKET_STATUS[ticket.status as keyof typeof TICKET_STATUS]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium">Categoria</p>
                      <p className="text-sm text-muted-foreground">
                        {TICKET_CATEGORIES[ticket.category as keyof typeof TICKET_CATEGORIES]}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">ID da Corrida</p>
                      <p className="text-sm text-muted-foreground">#{ticket.rideId}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium">Descrição do Usuário</p>
                    <p className="text-sm text-muted-foreground">{ticket.description}</p>
                  </div>

                  {ticket.adminNotes && (
                    <div className="pt-2 border-t">
                      <p className="text-sm font-medium">Notas do Administrador</p>
                      <p className="text-sm text-muted-foreground">{ticket.adminNotes}</p>
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSelectedTicket(ticket);
                            setNewStatus(ticket.status);
                            setAdminNotes(ticket.adminNotes || '');
                          }}
                        >
                          Gerenciar Ticket
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Gerenciar Ticket {ticket.ticketCode}</DialogTitle>
                          <DialogDescription>
                            Atualize o status e adicione notas administrativas
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={newStatus} onValueChange={setNewStatus}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="open">Aberto</SelectItem>
                                <SelectItem value="in_analysis">Em Análise</SelectItem>
                                <SelectItem value="resolved">Resolvido</SelectItem>
                                <SelectItem value="banned">Banido</SelectItem>
                                <SelectItem value="forwarded_authorities">Encaminhado às Autoridades</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>Notas do Administrador</Label>
                            <Textarea
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                              placeholder="Adicione notas sobre a resolução do ticket..."
                              rows={5}
                            />
                          </div>

                          {newStatus === 'banned' && (
                            <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-md">
                              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                              <div className="text-sm">
                                <p className="font-medium text-red-900 dark:text-red-100">Atenção</p>
                                <p className="text-red-700 dark:text-red-300">
                                  Ao selecionar "Banido", o usuário será automaticamente banido da plataforma.
                                </p>
                              </div>
                            </div>
                          )}

                          {newStatus === 'forwarded_authorities' && (
                            <div className="flex items-start gap-2 p-3 bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-md">
                              <AlertCircle className="h-5 w-5 text-purple-600 mt-0.5" />
                              <div className="text-sm">
                                <p className="font-medium text-purple-900 dark:text-purple-100">Informação</p>
                                <p className="text-purple-700 dark:text-purple-300">
                                  Este caso será marcado como encaminhado às autoridades competentes.
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="flex justify-end gap-2 pt-4">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setSelectedTicket(null);
                                setAdminNotes('');
                                setNewStatus('');
                              }}
                            >
                              Cancelar
                            </Button>
                            <Button
                              onClick={handleUpdateTicket}
                              disabled={updateTicket.isPending}
                            >
                              {updateTicket.isPending ? 'Salvando...' : 'Salvar Alterações'}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Nenhum ticket de suporte encontrado</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
