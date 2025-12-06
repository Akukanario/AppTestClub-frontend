export interface User {
  id: string;
  email: string;
  name?: string;
  role: 'DEVELOPER' | 'TESTER' | 'ADMIN';
  avatar?: string;
  bio?: string;
  developerRating: number;
  developerReviews: number;
  testerRating: number;
  testerReviews: number;
  acceptedTerms?: boolean; // ✅ opcional, para saber si aceptó la política
}

export interface App {
  id: string;
  title: string;
  description: string;
  category?: string;
  packageName?: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | 'COMPLETED';
  developerId: string;
  developer?: User;
  testSessions?: TestSession[];
  createdAt: string;
  updatedAt: string;
}

export interface TestSession {
  id: string;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'REJECTED';
  appId: string;
  app?: App;
  testerId: string;
  tester?: User;
  feedback?: string;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  fromUserId: string;
  toUserId: string;
  createdAt: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  token: string | null;
  login: (token: string) => Promise<void>;
  logout: () => void;
  acceptTerms: (userId: string) => Promise<void>; // ✅ añadida
}