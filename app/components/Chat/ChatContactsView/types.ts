export interface Friend {
  id: string;
  nick: string;
  online?: boolean;
}

export interface Message {
  id: string;
  fromMe: boolean;
  text: string;
  selfDestructTime?: number;
  createdAt?: number;
}
