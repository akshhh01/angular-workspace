export interface User {
  id: number|null;
  name: string;
  email: string;
  password: string;
  mobile: string;
  joinedAt:Date;
  role: string;
}

