export enum UserRole {
  Admin = 'Admin',
  Manager = 'Manager',
  Employee = 'Employee'
}

export interface UserModel {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  photo?: string; 
  createdAt: Date;
}