export type ApiResult<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
    };

export type EventPayload = {
  name: string;
  slug?: string;
  clientName?: string | null;
  venue?: string | null;
  address?: string | null;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  status?: string;
};

export type GuestPayload = {
  name: string;
  phone?: string | null;
  email?: string | null;
  institution?: string | null;
  category?: string;
  tableNumber?: string | null;
  companionAllowed?: number;
  rsvpStatus?: string;
  notes?: string | null;
};

export type CheckinPayload = {
  eventId: string;
  qrToken: string;
  gateName?: string | null;
  deviceId?: string | null;
};

export type SouvenirRedeemPayload = {
  eventId: string;
  qrToken: string;
  counterName?: string | null;
  deviceId?: string | null;
  notes?: string | null;
};
