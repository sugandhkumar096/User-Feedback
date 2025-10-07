'use client';

import { MessageCard } from '@/app/components/messagecard';
import { Button } from '@/app/components/ui/button';
import { Separator } from '@/app/components/ui/separator';
import { Switch } from '@/app/components/ui/switch';
import { useToast } from '@/app/components/ui/use-toast';
import { Message } from '@/app/model/User';
import { ApiResponse } from '@/app/types/ApiResponse';
import { zodResolver } from '@hookform/resolvers/zod';
import axios, { AxiosError } from 'axios';
import { Loader2, RefreshCcw } from 'lucide-react';
import { User } from 'next-auth';
import { useSession } from 'next-auth/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { acceptMessageSchema } from '@/app/schemas/acceptMessageSchema';
import './dash.css';

function UserDashboard() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const { toast } = useToast();

  const handleDeleteMessage = (messageId: string) => {
    setMessages(messages.filter((message) => message._id !== messageId));
  };

  const { data: session } = useSession();

  const form = useForm({
    resolver: zodResolver(acceptMessageSchema),
  });

  const { register, watch, setValue } = form;
  const acceptMessages = watch('acceptMessages');

  const fetchAcceptMessages = useCallback(async () => {
    setIsSwitchLoading(true);
    try {
      const response = await axios.get<ApiResponse>('/api/accept-messages');
      setValue('acceptMessages', response.data.isAcceptingMessages ?? false);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast({
        title: 'Error',
        description:
          axiosError.response?.data.message ??
          'Failed to fetch message settings',
        variant: 'destructive',
      });
    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue, toast]);

  const fetchMessages = useCallback(
    async (refresh: boolean = false) => {
      setIsLoading(true);
      setIsSwitchLoading(false);
      try {
        const response = await axios.get<ApiResponse>('/api/get-messages');
        setMessages(response.data.messages || []);
        if (refresh) {
          toast({
            title: 'Refreshed Messages',
            description: 'Showing latest messages',
          });
        }
      } catch (error) {
        const axiosError = error as AxiosError<ApiResponse>;
        toast({
          title: 'Error',
          description:
            axiosError.response?.data.message ?? 'Failed to fetch messages',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
        setIsSwitchLoading(false);
      }
    },
    [setIsLoading, setMessages, toast]
  );

  const handlePostMessage = useCallback(async () => {
    if (!newMessage.trim()) {
      toast({ title: 'Message is empty', variant: 'destructive' });
      return;
    }
    if (!session || !session.user) return;
    setIsPosting(true);
    try {
      const { username } = session.user as User;
      const response = await axios.post<ApiResponse>('/api/send-message', {
        username,
        content: newMessage.trim(),
      });
      toast({ title: response.data.message || 'Message posted' });
      setNewMessage('');
      await fetchMessages(true);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast({
        title: 'Error',
        description: axiosError.response?.data.message ?? 'Failed to post message',
        variant: 'destructive',
      });
    } finally {
      setIsPosting(false);
    }
  }, [newMessage, session, toast, fetchMessages]);

  const handleSuggest = useCallback(async () => {
    setIsSuggesting(true);
    try {
      const res = await axios.post<{ success: boolean; questions: string }>(
        '/api/suggest-messages'
      );
      const combined = res.data.questions || '';
      const parts = combined.split('||').map((p) => p.trim()).filter(Boolean);
      if (parts.length > 0) {
        setNewMessage(parts[0]);
        toast({ title: 'Suggestion added', description: parts[0] });
      } else {
        toast({ title: 'No suggestions returned', variant: 'destructive' });
      }
    } catch (error) {
      console.error('AI suggestion error:', error);
      toast({ title: 'Failed to get suggestions', variant: 'destructive' });
    } finally {
      setIsSuggesting(false);
    }
  }, [toast]);

  // Fetch initial state from the server
  useEffect(() => {
    if (!session || !session.user) return;

    fetchMessages();

    fetchAcceptMessages();
  }, [session, setValue, toast, fetchAcceptMessages, fetchMessages]);

  // Handle switch change
  const handleSwitchChange = async () => {
    try {
      const response = await axios.post<ApiResponse>('/api/accept-messages', {
        acceptMessages: !acceptMessages,
      });
      setValue('acceptMessages', !acceptMessages);
      toast({
        title: response.data.message,
        variant: 'default',
      });
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast({
        title: 'Error',
        description:
          axiosError.response?.data.message ??
          'Failed to update message settings',
        variant: 'destructive',
      });
    }
  };

  if (!session || !session.user) {
    return <div></div>;
  }

  const { username } = session.user as User;

  const baseUrl = `${window.location.protocol}//${window.location.host}`;
  const profileUrl = `${baseUrl}/u/${username}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl);
    toast({
      title: 'URL Copied!',
      description: 'Profile URL has been copied to clipboard.',
    });
  };

  return (
    <div className="dashboard-container">
  <div className="dashboard-header">
    <h1 className="dashboard-title">User Dashboard</h1>
    <p className="dashboard-subtitle">Manage your anonymous feedback and messages</p>
  </div>

  <div className="dashboard-link-section">
    <h2 className="section-title">
      <span className="section-icon"></span>
      Your Unique Link
    </h2>
    <div className="link-input-wrapper">
      <input
        type="text"
        value={profileUrl}
        disabled
        className="link-input"
      />
      <Button
        onClick={copyToClipboard}
        className="copy-button"
      >
        Copy Link
      </Button>
    </div>
  </div>

  <div className="message-settings">
    <div className="message-settings-info">
      <div className="message-settings-icon">
        <span>💬</span>
      </div>
      <div>
        <h3 className="message-settings-title">Message Settings</h3>
        <p className="message-settings-desc">Control who can send you messages</p>
      </div>
    </div>
    <div className="message-settings-toggle">
      <span className="toggle-status">
        {acceptMessages ? 'Accepting Messages' : 'Not Accepting Messages'}
      </span>
      <Switch
        {...register('acceptMessages')}
        checked={acceptMessages}
        onCheckedChange={handleSwitchChange}
        disabled={isSwitchLoading}
        className="toggle-switch"
      />
    </div>
  </div>

  <Separator className="separator" />

  <div className="share-thoughts-section">
    <h2 className="share-title">
      <span className="status-dot"></span>
      Share Your Thoughts
    </h2>
    <div className="share-input-wrapper">
      <textarea
        className="share-textarea"
        placeholder="What's on your mind? Share your thoughts with the world..."
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
      />
      <div className="share-buttons">
        <Button
          onClick={handlePostMessage}
          disabled={isPosting}
          className="post-button"
        >
          {isPosting ? <Loader2 className="loader" /> : '🚀'}
          {isPosting ? 'Posting...' : 'Post Message'}
        </Button>
        <Button
          onClick={handleSuggest}
          variant={'outline'}
          disabled={isSuggesting}
          className="suggest-button"
        >
          {isSuggesting ? <Loader2 className="loader" /> : '🤖'}
          {isSuggesting ? 'Thinking...' : 'AI Suggest'}
        </Button>
      </div>
    </div>
  </div>

  <div className="messages-header">
    <h3 className="messages-title">Your Messages</h3>
    <Button
      className="refresh-button"
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        fetchMessages(true);
      }}
    >
      {isLoading ? (
        <Loader2 className="loader" />
      ) : (
        <RefreshCcw className="refresh-icon" />
      )}
      {isLoading ? 'Refreshing...' : 'Refresh'}
    </Button>
  </div>

  <div className="messages-grid">
    {messages.length > 0 ? (
      messages.map((message, index) => (
        <MessageCard
          key={String(messages[index]._id)} // Use the index as the key to avoid React warnings   
          message={message}
          onMessageDelete={handleDeleteMessage}
        />
      ))  
    ) : (
      <div className="no-messages">
        <div className="no-messages-icon">
          <span>📭</span>
        </div>
        <h4 className="no-messages-title">No messages yet</h4>
        <p className="no-messages-desc">
          Share your link to start receiving anonymous feedback!
        </p>
      </div>
    )}
  </div>
</div>

  );
}

export default UserDashboard;