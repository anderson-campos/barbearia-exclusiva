export type Service = {
  id: string;
  name: string;
  priceCents: number;
  durationMinutes: number;
};

export type Staff = {
  id: string;
  name: string;
  photo: string;
  rating: number;
};

export type TimeSlot = {
  time: string;
  available: boolean;
};

export type BookingPayload = {
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
};