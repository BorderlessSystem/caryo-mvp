import React, { createContext, useContext, useState, useEffect } from 'react';
import { LanguageCode } from '@/const';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translations dictionary
const translations: Record<LanguageCode, Record<string, string>> = {
  'pt-BR': {
    // Common
    'common.welcome': 'Bem-vindo',
    'common.login': 'Entrar',
    'common.logout': 'Sair',
    'common.save': 'Salvar',
    'common.cancel': 'Cancelar',
    'common.confirm': 'Confirmar',
    'common.back': 'Voltar',
    'common.next': 'Próximo',
    'common.loading': 'Carregando...',
    'common.error': 'Erro',
    'common.success': 'Sucesso',
    
    // Navigation
    'nav.home': 'Início',
    'nav.rides': 'Corridas',
    'nav.history': 'Histórico',
    'nav.profile': 'Perfil',
    'nav.support': 'Suporte',
    'nav.admin': 'Administração',
    
    // User types
    'user.passenger': 'Passageiro',
    'user.driver': 'Motorista',
    'user.admin': 'Administrador',
    
    // Ride
    'ride.request': 'Solicitar Corrida',
    'ride.origin': 'Origem',
    'ride.destination': 'Destino',
    'ride.price': 'Preço',
    'ride.code': 'Código da Corrida',
    'ride.status': 'Status',
    'ride.accept': 'Aceitar Corrida',
    'ride.start': 'Iniciar Corrida',
    'ride.complete': 'Finalizar Corrida',
    'ride.cancel': 'Cancelar Corrida',
    
    // Payment
    'payment.method': 'Forma de Pagamento',
    'payment.confirm': 'Confirmar Pagamento',
    'payment.receipt': 'Confirmar Recebimento',
    
    // Rating
    'rating.title': 'Avalie sua Experiência',
    'rating.stars': 'Estrelas',
    'rating.justification': 'Justificativa',
    'rating.submit': 'Enviar Avaliação',
    
    // Support
    'support.title': 'Suporte',
    'support.create': 'Abrir Ticket',
    'support.ticket': 'Ticket',
    'support.category': 'Categoria',
    'support.description': 'Descrição',
    
    // Profile
    'profile.name': 'Nome',
    'profile.email': 'Email',
    'profile.phone': 'Telefone',
    'profile.cpf': 'CPF',
    'profile.cnh': 'CNH',
    'profile.car': 'Veículo',
    'profile.subscription': 'Assinatura',
  },
  'en': {
    // Common
    'common.welcome': 'Welcome',
    'common.login': 'Login',
    'common.logout': 'Logout',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    
    // Navigation
    'nav.home': 'Home',
    'nav.rides': 'Rides',
    'nav.history': 'History',
    'nav.profile': 'Profile',
    'nav.support': 'Support',
    'nav.admin': 'Administration',
    
    // User types
    'user.passenger': 'Passenger',
    'user.driver': 'Driver',
    'user.admin': 'Administrator',
    
    // Ride
    'ride.request': 'Request Ride',
    'ride.origin': 'Origin',
    'ride.destination': 'Destination',
    'ride.price': 'Price',
    'ride.code': 'Ride Code',
    'ride.status': 'Status',
    'ride.accept': 'Accept Ride',
    'ride.start': 'Start Ride',
    'ride.complete': 'Complete Ride',
    'ride.cancel': 'Cancel Ride',
    
    // Payment
    'payment.method': 'Payment Method',
    'payment.confirm': 'Confirm Payment',
    'payment.receipt': 'Confirm Receipt',
    
    // Rating
    'rating.title': 'Rate your Experience',
    'rating.stars': 'Stars',
    'rating.justification': 'Justification',
    'rating.submit': 'Submit Rating',
    
    // Support
    'support.title': 'Support',
    'support.create': 'Open Ticket',
    'support.ticket': 'Ticket',
    'support.category': 'Category',
    'support.description': 'Description',
    
    // Profile
    'profile.name': 'Name',
    'profile.email': 'Email',
    'profile.phone': 'Phone',
    'profile.cpf': 'CPF',
    'profile.cnh': 'Driver License',
    'profile.car': 'Vehicle',
    'profile.subscription': 'Subscription',
  },
  'es': {
    // Common
    'common.welcome': 'Bienvenido',
    'common.login': 'Iniciar sesión',
    'common.logout': 'Cerrar sesión',
    'common.save': 'Guardar',
    'common.cancel': 'Cancelar',
    'common.confirm': 'Confirmar',
    'common.back': 'Volver',
    'common.next': 'Siguiente',
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.success': 'Éxito',
    
    // Navigation
    'nav.home': 'Inicio',
    'nav.rides': 'Viajes',
    'nav.history': 'Historial',
    'nav.profile': 'Perfil',
    'nav.support': 'Soporte',
    'nav.admin': 'Administración',
    
    // User types
    'user.passenger': 'Pasajero',
    'user.driver': 'Conductor',
    'user.admin': 'Administrador',
    
    // Ride
    'ride.request': 'Solicitar Viaje',
    'ride.origin': 'Origen',
    'ride.destination': 'Destino',
    'ride.price': 'Precio',
    'ride.code': 'Código del Viaje',
    'ride.status': 'Estado',
    'ride.accept': 'Aceptar Viaje',
    'ride.start': 'Iniciar Viaje',
    'ride.complete': 'Finalizar Viaje',
    'ride.cancel': 'Cancelar Viaje',
    
    // Payment
    'payment.method': 'Método de Pago',
    'payment.confirm': 'Confirmar Pago',
    'payment.receipt': 'Confirmar Recepción',
    
    // Rating
    'rating.title': 'Califica tu Experiencia',
    'rating.stars': 'Estrellas',
    'rating.justification': 'Justificación',
    'rating.submit': 'Enviar Calificación',
    
    // Support
    'support.title': 'Soporte',
    'support.create': 'Abrir Ticket',
    'support.ticket': 'Ticket',
    'support.category': 'Categoría',
    'support.description': 'Descripción',
    
    // Profile
    'profile.name': 'Nombre',
    'profile.email': 'Email',
    'profile.phone': 'Teléfono',
    'profile.cpf': 'CPF',
    'profile.cnh': 'Licencia de Conducir',
    'profile.car': 'Vehículo',
    'profile.subscription': 'Suscripción',
  },
  'ru': {
    // Common
    'common.welcome': 'Добро пожаловать',
    'common.login': 'Войти',
    'common.logout': 'Выйти',
    'common.save': 'Сохранить',
    'common.cancel': 'Отмена',
    'common.confirm': 'Подтвердить',
    'common.back': 'Назад',
    'common.next': 'Далее',
    'common.loading': 'Загрузка...',
    'common.error': 'Ошибка',
    'common.success': 'Успех',
    
    // Navigation
    'nav.home': 'Главная',
    'nav.rides': 'Поездки',
    'nav.history': 'История',
    'nav.profile': 'Профиль',
    'nav.support': 'Поддержка',
    'nav.admin': 'Администрирование',
    
    // User types
    'user.passenger': 'Пассажир',
    'user.driver': 'Водитель',
    'user.admin': 'Администратор',
    
    // Ride
    'ride.request': 'Заказать поездку',
    'ride.origin': 'Откуда',
    'ride.destination': 'Куда',
    'ride.price': 'Цена',
    'ride.code': 'Код поездки',
    'ride.status': 'Статус',
    'ride.accept': 'Принять поездку',
    'ride.start': 'Начать поездку',
    'ride.complete': 'Завершить поездку',
    'ride.cancel': 'Отменить поездку',
    
    // Payment
    'payment.method': 'Способ оплаты',
    'payment.confirm': 'Подтвердить оплату',
    'payment.receipt': 'Подтвердить получение',
    
    // Rating
    'rating.title': 'Оцените поездку',
    'rating.stars': 'Звезды',
    'rating.justification': 'Обоснование',
    'rating.submit': 'Отправить оценку',
    
    // Support
    'support.title': 'Поддержка',
    'support.create': 'Открыть тикет',
    'support.ticket': 'Тикет',
    'support.category': 'Категория',
    'support.description': 'Описание',
    
    // Profile
    'profile.name': 'Имя',
    'profile.email': 'Email',
    'profile.phone': 'Телефон',
    'profile.cpf': 'CPF',
    'profile.cnh': 'Водительские права',
    'profile.car': 'Автомобиль',
    'profile.subscription': 'Подписка',
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('caryo-language');
    return (saved as LanguageCode) || 'pt-BR';
  });

  useEffect(() => {
    localStorage.setItem('caryo-language', language);
  }, [language]);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
