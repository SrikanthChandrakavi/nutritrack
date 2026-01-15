import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { API_BASE_URL } from '../../config';

const ChatBot = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { text: "Hi! I'm your personal AI Nutritionist. Ask me anything about your diet or health goals!", sender: 'bot' }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || !user) return;

        const userMsg = input;
        setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
        setInput("");
        setIsTyping(true);

        // Build basic history string (last 6 messages)
        const historyText = messages.slice(-6).map(m =>
            `${m.sender === 'user' ? 'User' : 'AI'}: ${m.text}`
        ).join('\n');

        try {
            const res = await fetch(`${API_BASE_URL}/api/ai/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    message: userMsg,
                    history: historyText
                })
            });
            const data = await res.json();

            setMessages(prev => [...prev, { text: data.response, sender: 'bot' }]);
        } catch (error) {
            setMessages(prev => [...prev, { text: "Sorry, I can't reach the server right now. " + error.message, sender: 'bot' }]);
        } finally {
            setIsTyping(false);
        }
    };

    if (!user) return null; // Only show for logged in users

    return (
        <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000, fontFamily: 'Inter, sans-serif' }}>
            {/* Chat Window */}
            {isOpen && (
                <div style={{
                    position: 'absolute', bottom: '70px', right: '0',
                    width: '350px', height: '500px',
                    background: 'white', borderRadius: '16px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                    display: 'flex', flexDirection: 'column',
                    overflow: 'hidden',
                    border: '1px solid #E2E8F0'
                }}>
                    <div style={{ padding: '16px', background: '#0F172A', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Bot size={20} /> <span style={{ fontWeight: '600' }}>NutriTrack AI</span>
                        </div>
                        <X size={20} style={{ cursor: 'pointer' }} onClick={() => setIsOpen(false)} />
                    </div>

                    <div style={{ flex: 1, padding: '16px', overflowY: 'auto', background: '#F8FAFC', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {messages.map((msg, i) => (
                            <div key={i} style={{
                                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: '80%',
                                padding: '10px 14px',
                                borderRadius: msg.sender === 'user' ? '12px 12px 0 12px' : '12px 12px 12px 0',
                                background: msg.sender === 'user' ? '#3B82F6' : 'white',
                                color: msg.sender === 'user' ? 'white' : '#1E293B',
                                border: msg.sender === 'bot' ? '1px solid #E2E8F0' : 'none',
                                fontSize: '14px',
                                lineHeight: '1.4'
                            }}>
                                {msg.text}
                            </div>
                        ))}
                        {isTyping && (
                            <div style={{ alignSelf: 'flex-start', padding: '10px', color: '#64748B', fontSize: '12px' }}>
                                AI is thinking...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div style={{ padding: '12px', background: 'white', borderTop: '1px solid #E2E8F0', display: 'flex', gap: '8px' }}>
                        <input
                            type="text"
                            placeholder="Ask me anything..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #E2E8F0', outline: 'none' }}
                        />
                        <button
                            onClick={handleSend}
                            style={{ background: '#3B82F6', color: 'white', border: 'none', borderRadius: '8px', width: '40px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '56px', height: '56px', borderRadius: '28px',
                    background: '#0F172A', color: 'white',
                    border: 'none', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.3)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
                {isOpen ? <X size={24} /> : <MessageCircle size={28} />}
            </button>
        </div>
    );
};

export default ChatBot;
