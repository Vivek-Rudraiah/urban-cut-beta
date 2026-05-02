import salon1 from "@/assets/salon-1.jpg";
import salon2 from "@/assets/salon-2.jpg";
import salon3 from "@/assets/salon-3.jpg";
import salonHero from "@/assets/salon-hero.jpg";
import barber1 from "@/assets/barber-1.jpg";
import barber2 from "@/assets/barber-2.jpg";
import barber3 from "@/assets/barber-3.jpg";

export type BarberStatus = "available" | "busy" | "off";

export interface Barber {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  photo: string;
  status: BarberStatus;
  busyUntil?: string;
  salonId: string;
}

export interface Service {
  id: string;
  name: string;
  duration: string;
  price: number;
}

export interface Salon {
  id: string;
  name: string;
  image: string;
  hero: string;
  rating: number;
  reviews: number;
  distance: string;
  waitTime: string;
  openNow: boolean;
  address: string;
  description: string;
  services: Service[];
  barberIds: string[];
}

export const barbers: Barber[] = [
  { id: "b1", name: "Marcus Vale", specialty: "Fades & Beard Sculpt", rating: 4.9, reviews: 312, photo: barber1, status: "available", salonId: "s1" },
  { id: "b2", name: "Elena Cross", specialty: "Color & Balayage", rating: 4.8, reviews: 198, photo: barber2, status: "busy", busyUntil: "6:25 PM", salonId: "s2" },
  { id: "b3", name: "Kai Tanaka", specialty: "Sharp Cuts & Styling", rating: 5.0, reviews: 421, photo: barber3, status: "available", salonId: "s1" },
  { id: "b4", name: "Jordan Reyes", specialty: "Classic Barbering", rating: 4.7, reviews: 156, photo: barber1, status: "off", salonId: "s3" },
  { id: "b5", name: "Sofia Lin", specialty: "Bridal & Updos", rating: 4.9, reviews: 289, photo: barber2, status: "available", salonId: "s2" },
];

const baseServices: Service[] = [
  { id: "sv1", name: "Signature Cut", duration: "45 min", price: 55 },
  { id: "sv2", name: "Beard Sculpt", duration: "30 min", price: 35 },
  { id: "sv3", name: "Cut + Beard Combo", duration: "1 hr", price: 80 },
  { id: "sv4", name: "Hot Towel Shave", duration: "30 min", price: 40 },
  { id: "sv5", name: "Color & Style", duration: "1.5 hr", price: 120 },
];

export const salons: Salon[] = [
  {
    id: "s1",
    name: "Noir Atelier",
    image: salon1,
    hero: salonHero,
    rating: 4.9,
    reviews: 842,
    distance: "0.4 km",
    waitTime: "5 min",
    openNow: true,
    address: "12 Mercer St, SoHo",
    description: "An intimate, dimly-lit atelier where precision cuts meet considered craft. Reserved for the modern gentleman.",
    services: baseServices,
    barberIds: ["b1", "b3"],
  },
  {
    id: "s2",
    name: "Maison D'Or",
    image: salon2,
    hero: salon2,
    rating: 4.8,
    reviews: 612,
    distance: "1.1 km",
    waitTime: "12 min",
    openNow: true,
    address: "88 Madison Ave",
    description: "Marble, gold and a quiet hum. A full-service salon for those who treat grooming as ritual.",
    services: baseServices,
    barberIds: ["b2", "b5"],
  },
  {
    id: "s3",
    name: "The Iron Chair",
    image: salon3,
    hero: salon3,
    rating: 4.7,
    reviews: 405,
    distance: "2.3 km",
    waitTime: "20 min",
    openNow: false,
    address: "204 Hudson St",
    description: "Industrial heritage barbershop. Edison bulbs, leather chairs, classic technique.",
    services: baseServices,
    barberIds: ["b4"],
  },
];

export const instantSlots = [
  { id: "i1", salon: "Noir Atelier", barber: "Marcus Vale", time: "in 15 min", price: 55 },
  { id: "i2", salon: "Maison D'Or", barber: "Sofia Lin", time: "in 25 min", price: 65 },
  { id: "i3", salon: "Noir Atelier", barber: "Kai Tanaka", time: "in 40 min", price: 60 },
];

export const upcomingBookings = [
  { id: "bk1", salon: "Noir Atelier", barber: "Marcus Vale", service: "Signature Cut", date: "Tomorrow", time: "3:30 PM" },
];
export const pastBookings = [
  { id: "bk2", salon: "Maison D'Or", barber: "Sofia Lin", service: "Color & Style", date: "Apr 18", time: "5:00 PM" },
  { id: "bk3", salon: "Noir Atelier", barber: "Kai Tanaka", service: "Cut + Beard Combo", date: "Apr 02", time: "11:00 AM" },
];

export const getSalon = (id: string) => salons.find(s => s.id === id);
export const getBarber = (id: string) => barbers.find(b => b.id === id);
