export interface RsvpEntry {
  id: string;
  name: string;
  status: 'Hadir' | 'Tidak Hadir' | 'Ragu';
  guestCount: number;
  message?: string;
  createdAt: string;
}

export interface AgendaItem {
  time: string;
  title: string;
  description: string;
}
