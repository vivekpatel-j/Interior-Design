export interface RoomHotspot {
  id: string; // 'bedroom' | 'kitchen' | 'bathroom' | 'living-room'
  name: string;
  x: number; // percentage from left
  y: number; // percentage from top
  previewImage: string;
  description: string;
}

export interface DesignStyle {
  id: string; // 'modern' | 'luxury' | 'minimalist' | 'scandinavian'
  name: string;
  tagline: string;
  description: string;
  previewImage: string;
}

export interface DesignStep {
  number: string;
  title: string;
  description: string;
}

export interface FeatureCard {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface PricingPlan {
  name: string;
  price: string;
  period: string;
  features: string[];
  ctaText: string;
  popular: boolean;
}

export interface RoomDesignCard {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface ProjectState {
  uploadedFile: File | null;
  uploadedFileName: string;
  uploadedFileUrl: string | null;
  selectedRoom: string; // 'bedroom' | 'kitchen' | 'bathroom' | 'living-room'
  selectedStyle: string; // 'modern' | 'luxury' | 'minimalist' | 'scandinavian'
  isAnalyzing: boolean;
  analysisComplete: boolean;
}
