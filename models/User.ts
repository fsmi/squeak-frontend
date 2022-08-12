export interface User {
  displayName: string;
  permissions: string[];
  username: string;
}

export interface Credentials {
  token: string;
  user: User;
}
