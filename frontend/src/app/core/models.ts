export type PlatformId = 'android' | 'ios';

export interface PlatformView {
  id: PlatformId;
  requirement: string;
  note?: string;
  available: boolean;
  sizeBytes: number | null;
  downloadUrl: string | null;
}

export interface AppView {
  slug: string;
  name: string;
  status: 'available' | 'soon';
  beta?: boolean;
  tagline: string;
  description: string;
  version: string;
  icon: string;
  category: string;
  languages: string[];
  features: { title: string; text: string }[];
  availability?: string;
  platforms: PlatformView[];
}

export interface Service {
  id: string;
  icon: 'phone' | 'globe' | 'layers' | 'server';
  title: string;
  summary: string;
  includes: string[];
}

export interface Offer {
  id: string;
  title: string;
  audience: string;
  price: string | null;
  priceNote: string;
  includes: string[];
  featured?: boolean;
}

export interface ServicesData {
  services: Service[];
  offers: Offer[];
}

export const PLATFORM_NAMES: Record<PlatformId, string> = {
  android: 'Android',
  ios: 'iOS',
};
