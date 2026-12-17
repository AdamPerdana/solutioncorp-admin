export type Admin = {
  id: number;
  username: string;
  name: string;
  isMaster: boolean;
};

export type LoginInput = {
  username: string;
  password: string;
};
