import axios, { AxiosInstance } from 'axios';

export interface SubscriptionPlan {
  id: number;
  name: string;
  plan_type: string;
  price: string;
  duration_days: number;
  description: string;
  features: string[];
  max_chat_participants: number;
  chat_features: {
    voice?: boolean;
    files?: boolean;
    video?: boolean;
  };
}

export interface ChatRoom {
  id: number;
  name: string;
  description: string;
  plan_name: string;
  is_active: boolean;
  allow_voice_messages: boolean;
  allow_file_sharing: boolean;
  allow_video_calls: boolean;
  max_participants: number;
  active_participants_count: number;
}

export interface ChatParticipant {
  id: number;
  user_name: string;
  user_avatar?: string;
  role: 'member' | 'moderator' | 'admin';
  last_seen: string;
  unread_count: number;
  is_muted: boolean;
  can_send_messages: boolean;
}

export interface ChatMessage {
  id: number;
  sender: number;
  sender_name: string;
  sender_avatar?: string;
  message_type: 'text' | 'voice' | 'file' | 'image' | 'system';
  content: string;
  file_url?: string;
  created_at: string;
  is_edited: boolean;
  edited_at?: string;
  reply_to?: number;
  reply_to_message?: {
    id: number;
    content: string;
    sender_name: string;
    message_type: string;
  };
}

export interface ChatMessageCreate {
  message_type: 'text' | 'voice' | 'file' | 'image';
  content: string;
  file_url?: string;
  reply_to?: number;
}

class ChatService {
  private apiClient: AxiosInstance;

  constructor() {
    this.apiClient = axios.create({
      baseURL: 'http://localhost:8000/api/',
    });

    // Add token to requests
    this.apiClient.interceptors.request.use((config) => {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Get user's chat room based on subscription
  async getUserChatRoom(): Promise<ChatRoom> {
    const response = await this.apiClient.get('subscriptions/chat/room/');
    return response.data;
  }

  // Join chat room
  async joinChatRoom(): Promise<{
    chat_room: ChatRoom;
    participant: ChatParticipant;
    joined: boolean;
  }> {
    const response = await this.apiClient.post('subscriptions/chat/join/');
    return response.data;
  }

  // Get messages for a chat room
  async getChatMessages(roomId: number, page = 1): Promise<{
    count: number;
    next?: string;
    previous?: string;
    results: ChatMessage[];
  }> {
    const response = await this.apiClient.get(`subscriptions/chat/room/${roomId}/messages/?page=${page}`);
    return response.data;
  }

  // Send a message
  async sendMessage(roomId: number, message: ChatMessageCreate): Promise<ChatMessage> {
    const response = await this.apiClient.post(`subscriptions/chat/room/${roomId}/send/`, message);
    return response.data;
  }

  // Get chat participants
  async getChatParticipants(roomId: number): Promise<ChatParticipant[]> {
    const response = await this.apiClient.get(`subscriptions/chat/room/${roomId}/participants/`);
    return response.data;
  }

  // Edit message
  async editMessage(messageId: number, content: string): Promise<ChatMessage> {
    const response = await this.apiClient.put(`subscriptions/chat/message/${messageId}/edit/`, { content });
    return response.data;
  }

  // Delete message
  async deleteMessage(messageId: number): Promise<void> {
    await this.apiClient.delete(`subscriptions/chat/message/${messageId}/delete/`);
  }
}

export const chatService = new ChatService();