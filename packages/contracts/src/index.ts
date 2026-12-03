// Only public API types belong here. Never export database or server internals.
export interface HelloResponse {
  message: string;
  service: string;
  environment: string;
}

export interface Message {
  id: string;
  text: string;
  createdAt: string;
}

export interface MessageListResponse { messages: Message[] }
export interface CreateMessageRequest { text: string }
