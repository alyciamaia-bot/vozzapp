require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const PORT = process.env.PORT || 4000;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Helper: validate token and return user
async function validateToken(accessToken) {
  if (!accessToken) return null;
  try {
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (error || !data?.user) return null;
    return data.user;
  } catch (err) {
    return null;
  }
}

// Middleware for HTTP routes
async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const user = await validateToken(token);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  req.authUser = user;
  next();
}

// Create or fetch conversation between two users (ensures ordering)
app.post('/conversations', authMiddleware, async (req, res) => {
  const { other_user_id } = req.body;
  const me = req.authUser.id;

  if (!other_user_id) return res.status(400).json({ error: 'other_user_id required' });
  if (other_user_id === me) return res.status(400).json({ error: 'Cannot create conversation with yourself' });

  const { data: otherProfile } = await supabase.from('profiles').select('id,username,display_name').eq('id', other_user_id).single().catch(() => ({ data: null }));
  if (!otherProfile) return res.status(404).json({ error: 'Recipient not found' });

  const [p1, p2] = me < other_user_id ? [me, other_user_id] : [other_user_id, me];

  const { data: existing } = await supabase.from('conversations').select('*').eq('participant_1', p1).eq('participant_2', p2).limit(1).single().catch(() => ({ data: null }));
  if (existing) return res.json(existing);

  const { data, error } = await supabase.from('conversations').insert({ participant_1: p1, participant_2: p2 }).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.get('/conversations', authMiddleware, async (req, res) => {
  const me = req.authUser.id;
  const { data, error } = await supabase
    .from('conversations')
    .select('*, participant_1:participant_1 (id, username, display_name, avatar_url), participant_2:participant_2 (id, username, display_name, avatar_url)')
    .or(`participant_1.eq.${me},participant_2.eq.${me}`);
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

app.get('/messages/:conversationId', authMiddleware, async (req, res) => {
  const { conversationId } = req.params;
  const me = req.authUser.id;

  const { data: conv } = await supabase.from('conversations').select('*').eq('id', conversationId).single().catch(() => ({ data: null }));
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  if (conv.participant_1 !== me && conv.participant_2 !== me) return res.status(403).json({ error: 'Forbidden' });

  const { data, error } = await supabase
    .from('messages')
    .select('*, sender:sender_id (id, username, display_name, avatar_url)')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Socket.io auth middleware
io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;
  const user = await validateToken(token);
  if (!user) return next(new Error('Unauthorized'));
  socket.user = user;
  next();
});

io.on('connection', (socket) => {
  const user = socket.user;
  console.log('socket connected', user.id);

  socket.join(`user:${user.id}`);

  socket.on('join_conversation', async (conversationId) => {
    const { data: conv } = await supabase.from('conversations').select('*').eq('id', conversationId).single().catch(() => ({ data: null }));
    if (!conv) return socket.emit('error', 'Conversation not found');
    if (conv.participant_1 !== user.id && conv.participant_2 !== user.id) return socket.emit('error', 'Forbidden');
    socket.join(`conversation:${conversationId}`);
  });

  socket.on('send_message', async ({ conversation_id, content }) => {
    if (!content || !conversation_id) return socket.emit('error', 'Invalid payload');
    const { data: conv } = await supabase.from('conversations').select('*').eq('id', conversation_id).single().catch(() => ({ data: null }));
    if (!conv) return socket.emit('error', 'Conversation not found');
    const other = conv.participant_1 === user.id ? conv.participant_2 : conv.participant_1;
    if (conv.participant_1 !== user.id && conv.participant_2 !== user.id) return socket.emit('error', 'Forbidden');

    const { data, error } = await supabase.from('messages').insert({
      conversation_id,
      sender_id: user.id,
      content,
    }).select().single();

    if (error) {
      socket.emit('error', error.message);
      return;
    }

    io.to(`conversation:${conversation_id}`).emit('new_message', data);
    io.to(`user:${other}`).emit('new_message_notification', { conversation_id, message: data });
  });

  socket.on('disconnect', () => {
    console.log('socket disconnect', user.id);
  });
});

server.listen(PORT, () => {
  console.log(`Chat server listening on ${PORT}`);
});
