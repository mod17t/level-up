export interface Learner {
  id: string;
  email: string;
}

export interface Session {
  id: string;
  learnerId: string;
  expiresAt: Date;
}
