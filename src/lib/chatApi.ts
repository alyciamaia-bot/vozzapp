import { supabase, CHAT_SERVER_URL } from './supabase';

async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return (data as any)?.session?.access_token ?? null;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T | null> {
  const token = await getAccessToken();
  if (!token) return null;

  const response = await fetch(`${CHAT_SERVER_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    credentials: 'include',
    ...options,
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Chat API error', path, response.status, error);
    return null;
  }

  return response.json();
}

export async function fetchConversations(): Promise<any[] | null> {
  return request<any[]>('/conversations');
}

export async function fetchMessages(conversationId: string): Promise<any[] | null> {
  return request<any[]>(`/messages/${conversationId}`);
}

export async function createConversation(otherUserId: string): Promise<any | null> {
  return request<any>('/conversations', {
    method: 'POST',
    body: JSON.stringify({ other_user_id: otherUserId }),
  });
}
