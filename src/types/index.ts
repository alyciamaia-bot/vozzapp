export type Category =
  | 'Histórias'
  | 'Música'
  | 'Podcast'
  | 'Pensamentos'
  | 'Humor'
  | 'Educação'
  | 'Desabafo'
  | 'Notícias'
  | 'Esportes'
  | 'Tecnologia';

export type Visibility = 'publico' | 'apenas_seguidores';

export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
  followers_count?: number;
  following_count?: number;
  posts_count?: number;
}

export interface AudioPost {
  id: string;
  titulo: string;
  descricao?: string;
  categoria: Category;
  audio_url: string;
  duracao: number;
  visibilidade: Visibility;
  user_id: string;
  created_at: string;
  updated_at: string;
  user?: User;
  likes_count?: number;
  comments_count?: number;
  is_liked?: boolean;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user?: User;
}

export interface Like {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface Follow {
  id: string;
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: User;
}

export interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  created_at: string;
  last_message?: Message;
  other_user?: User;
  unread_count?: number;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string;
  type: 'like' | 'comment' | 'follow' | 'mention';
  post_id?: string;
  read: boolean;
  created_at: string;
  actor?: User;
  post?: AudioPost;
}
