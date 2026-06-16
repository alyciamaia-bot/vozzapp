import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AudioPost, User, Comment, Conversation, Message, Notification } from '../types';
import { supabase } from '../lib/supabase';
import {
  mockPosts,
  mockComments,
  mockConversations,
  mockMessages,
  mockNotifications,
  mockUsers,
  followedUsers,
} from '../lib/mockData';

interface PlayerState {
  currentPost: AudioPost | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
}

interface AppStore {
  // Auth
  isAuthenticated: boolean;
  user: User | null;
  setAuth: (isAuthenticated: boolean, user: User | null) => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, username: string, displayName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // Posts
  posts: AudioPost[];
  addPost: (post: AudioPost) => void;
  updatePost: (id: string, updates: Partial<AudioPost>) => void;
  deletePost: (id: string) => void;
  toggleLike: (postId: string) => void;

  // Comments
  comments: Comment[];
  addComment: (postId: string, content: string) => void;
  deleteComment: (commentId: string) => void;

  // Following
  following: Set<string>;
  toggleFollow: (userId: string) => void;
  isFollowing: (userId: string) => boolean;

  // Player
  player: PlayerState;
  setCurrentPost: (post: AudioPost | null) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;

  // Messages
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  pushMessage: (conversationId: string, message: Message) => void;
  sendMessage: (conversationId: string, content: string) => void;
  startConversation: (userId: string) => string;

  // Notifications
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  unreadNotificationsCount: number;
}

export const useStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Auth
      isAuthenticated: false,
      user: null,

      setAuth: (isAuthenticated: boolean, user: User | null) => {
        set({ isAuthenticated, user });
      },

      login: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          console.error('Login error', error);
          return false;
        }

        const userId = data.session?.user?.id;
        if (!userId) {
          console.error('Login did not return a user session', data);
          return false;
        }

        const { data: profile, error: profileError } = await supabase.from('profiles').select('*').eq('id', userId).single();
        if (profileError) {
          console.warn('Profile fetch error after login', profileError);
        }

        set({
          isAuthenticated: true,
          user: (profile as any) ?? {
            id: userId,
            email,
            username: '',
            display_name: '',
            created_at: new Date().toISOString(),
          },
        });
        return true;
      },

      register: async (email: string, password: string, username: string, displayName: string) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username,
              display_name: displayName,
            },
          },
        });

        if (error) {
          console.error('Register error', error);
          return false;
        }

        const user = data.user ?? data.session?.user;
        if (user) {
          const newUser: User = {
            id: user.id,
            email: user.email ?? email,
            username,
            display_name: displayName,
            avatar_url: undefined,
            bio: undefined,
            created_at: new Date().toISOString(),
          };
          set({ isAuthenticated: true, user: newUser });
          return true;
        }

        console.info('Register succeeded without returning an authenticated user/session. Account may require email confirmation.', data);
        return true;
      },

      logout: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
          console.error('Logout error', error);
        }
        set({ isAuthenticated: false, user: null, player: { ...get().player, currentPost: null, isPlaying: false } });
      },

      updateProfile: (updates: Partial<User>) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...updates } });
        }
      },

      // Theme
      theme: 'light',
      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: newTheme });
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
      },

      // Posts
      posts: mockPosts,

      addPost: (post: AudioPost) => {
        set((state) => ({
          posts: [post, ...state.posts],
          user: state.user ? { ...state.user, posts_count: (state.user.posts_count || 0) + 1 } : null,
        }));
      },

      updatePost: (id: string, updates: Partial<AudioPost>) => {
        set((state) => ({
          posts: state.posts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        }));
      },

      deletePost: (id: string) => {
        set((state) => ({
          posts: state.posts.filter((p) => p.id !== id),
          user: state.user ? { ...state.user, posts_count: Math.max(0, (state.user.posts_count || 0) - 1) } : null,
        }));
      },

      toggleLike: (postId: string) => {
        set((state) => ({
          posts: state.posts.map((p) => {
            if (p.id === postId) {
              const wasLiked = p.is_liked;
              return {
                ...p,
                is_liked: !wasLiked,
                likes_count: wasLiked ? (p.likes_count || 0) - 1 : (p.likes_count || 0) + 1,
              };
            }
            return p;
          }),
        }));
      },

      // Comments
      comments: mockComments,

      addComment: (postId: string, content: string) => {
        const user = get().user;
        if (!user) return;
        const newComment: Comment = {
          id: `comment-${Date.now()}`,
          post_id: postId,
          user_id: user.id,
          content,
          created_at: new Date().toISOString(),
          user,
        };
        set((state) => ({
          comments: [...state.comments, newComment],
          posts: state.posts.map((p) =>
            p.id === postId ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p
          ),
        }));
      },

      deleteComment: (commentId: string) => {
        const comment = get().comments.find((c) => c.id === commentId);
        set((state) => ({
          comments: state.comments.filter((c) => c.id !== commentId),
          posts: state.posts.map((p) =>
            p.id === comment?.post_id ? { ...p, comments_count: Math.max(0, (p.comments_count || 0) - 1) } : p
          ),
        }));
      },

      // Following
      following: followedUsers,

      toggleFollow: (userId: string) => {
        set((state) => {
          const newFollowing = new Set(state.following);
          if (newFollowing.has(userId)) {
            newFollowing.delete(userId);
          } else {
            newFollowing.add(userId);
          }
          return { following: newFollowing };
        });
      },

      isFollowing: (userId: string) => {
        return get().following.has(userId);
      },

      // Player
      player: {
        currentPost: null,
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        volume: 0.8,
      },

      setCurrentPost: (post: AudioPost | null) => {
        set((state) => ({ player: { ...state.player, currentPost: post, currentTime: 0 } }));
      },

      setIsPlaying: (isPlaying: boolean) => {
        set((state) => ({ player: { ...state.player, isPlaying } }));
      },

      setCurrentTime: (time: number) => {
        set((state) => ({ player: { ...state.player, currentTime: time } }));
      },

      setDuration: (duration: number) => {
        set((state) => ({ player: { ...state.player, duration } }));
      },

      setVolume: (volume: number) => {
        set((state) => ({ player: { ...state.player, volume } }));
      },

      // Messages
      conversations: mockConversations,
      messages: mockMessages,

      pushMessage: (conversationId: string, message: Message) => {
        set((state) => ({
          messages: {
            ...state.messages,
            [conversationId]: [...(state.messages[conversationId] || []), message],
          },
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, last_message: message, unread_count: 0 } : c
          ),
        }));
      },

      sendMessage: (conversationId: string, content: string) => {
        const user = get().user;
        if (!user) return;
        const newMessage: Message = {
          id: `msg-${Date.now()}`,
          conversation_id: conversationId,
          sender_id: user.id,
          content,
          created_at: new Date().toISOString(),
          sender: user,
        };
        set((state) => ({
          messages: {
            ...state.messages,
            [conversationId]: [...(state.messages[conversationId] || []), newMessage],
          },
          conversations: state.conversations.map((c) =>
            c.id === conversationId ? { ...c, last_message: newMessage, unread_count: 0 } : c
          ),
        }));
      },

      startConversation: (userId: string) => {
        const existing = get().conversations.find(
          (c) => c.participant_2 === userId || c.participant_1 === userId
        );
        if (existing) return existing.id;

        const otherUser = mockUsers.find((u) => u.id === userId);
        const newConv: Conversation = {
          id: `conv-${Date.now()}`,
          participant_1: 'current-user',
          participant_2: userId,
          created_at: new Date().toISOString(),
          other_user: otherUser,
          unread_count: 0,
        };
        set((state) => ({ conversations: [newConv, ...state.conversations] }));
        return newConv.id;
      },

      // Notifications
      notifications: mockNotifications,

      markNotificationRead: (id: string) => {
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
          unreadNotificationsCount: Math.max(0, state.unreadNotificationsCount - 1),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
          unreadNotificationsCount: 0,
        }));
      },

      unreadNotificationsCount: mockNotifications.filter((n) => !n.read).length,
    }),
    {
      name: 'vozzap-store',
      // Persist non-auth state only; auth will be initialized from Supabase session on start
      partialize: (state) => ({
        theme: state.theme,
        following: Array.from(state.following),
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Convert following array back to Set
          if (Array.isArray(state.following)) {
            state.following = new Set(state.following as unknown as string[]);
          }
          // Apply theme
          document.documentElement.classList.toggle('dark', state.theme === 'dark');
        }
      },
    }
  )
);
