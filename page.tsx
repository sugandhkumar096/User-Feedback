'use client';

import { Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import Autoplay from 'embla-carousel-autoplay';
import { Message } from '@/app/model/User';
import './home.css';

type PublicMessage = Message & { username: string };
import { useEffect, useState } from 'react';
import axios from 'axios';

import {
  Carousel,
  CarouselContent,
  CarouselItem, 
} from '@/app/components/ui/carousel';

export default function Home() {
  const [messages, setMessages] = useState<PublicMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await axios.get('/api/public-messages');
        if (response.data.messages) {
          setMessages(response.data.messages);
        }
      } catch (error: unknown) {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 401) {
          // Unauthenticated: show empty state without noisy errors
          setMessages([]);
        } else {
          console.error('Failed to fetch messages:', error);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, []);
  return (
    <>
  {/* Main content */}
  <main className="main row">
    {/* Heading Section */}
    <section className="section">
      <h1 className="">
        Dive into the World of Anonymous Feedback
      </h1>
      <p className="">
        True Feedback - Where your identity remains a secret. Share thoughts, get insights, stay anonymous.
      </p>
    </section>

    <section className="message-section">
  <div className="message">
    {isLoading ? (
      <div className="message">
        <div className="">
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-100"></div>
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-200"></div>
        </div>
        <p className="mt-3 text-gray-300">Loading messages...</p>
      </div>
    ) : messages.length > 0 ? (
      <div className="w-full max-w-4xl animate-slide-up grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {messages.map((message, index) => (
          <div key={index} className="message-box glass-effect card-hover border border-gray-700 shadow-xl p-5 rounded-2xl text-left transition-all duration-300 hover:scale-[1.02]">
            <div className="flex items-center space-x-2 mb-2">
              <Mail className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">
                Message from {message.username}
              </h3>
            </div>
            <p className="text-gray-200 text-base leading-relaxed mb-3">
              {message.content}
            </p>
            <p className="text-xs text-gray-400 flex items-center">
              <span className="w-2 h-2 bg-purple-400 rounded-full mr-2"></span>
              {new Date(message.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    ) : (
      <div className="text-center animate-fade-in">
        <div className="glass-effect rounded-2xl p-8 max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-300 text-lg">No messages to display yet.</p>
          <p className="text-gray-400 text-sm mt-2">Be the first to share your thoughts!</p>
        </div>
      </div>
    )}
  </div>
</section>

  </main>

  {/* Footer */}
  <footer className="footer">
    <div className="max-w-4xl mx-auto">
      <p className="text-gray-300">© 2024 True Feedback. All rights reserved.</p>
      <p className="text-gray-400 text-sm mt-1">
        Built with ❤️ for anonymous communication
      </p>
    </div>
  </footer>
</>

  );
}