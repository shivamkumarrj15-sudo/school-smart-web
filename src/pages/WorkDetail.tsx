import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Database } from '../services/db';
import { AiService } from '../services/ai';
import { Button } from '../components/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '../components/Card';
import { 
  ArrowLeft, BookOpen, Calendar, FileText, Video, Send, 
  Sparkles, Bot, User, HelpCircle, AlertCircle, ExternalLink 
} from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const WorkDetail: React.FC = () => {
  const { workId } = useParams<{ workId: string }>();
  const navigate = useNavigate();
  const { currentUser, uploads, teachers, classes, showToast } = useApp();

  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Authenticated safety check
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const work = uploads.find(u => u.id === workId);
  const teacher = work ? teachers.find(t => t.id === work.teacher_id) : null;
  const targetClass = work ? classes.find(c => c.id === work.class_id) : null;

  // Load existing chat history from logs on boot
  useEffect(() => {
    if (workId && currentUser) {
      const logs = Database.getChatLogs().filter(
        l => l.student_id === currentUser.id && l.work_id === workId
      );
      const formattedLogs: ChatMessage[] = [];
      logs.forEach(l => {
        formattedLogs.push({ sender: 'user', text: l.question, timestamp: l.created_at });
        formattedLogs.push({ sender: 'ai', text: l.answer, timestamp: l.created_at });
      });
      
      // If no history, add a welcoming message
      if (formattedLogs.length === 0 && work) {
        formattedLogs.push({
          sender: 'ai',
          text: `Hi ${currentUser.name}! I am your AI Study Assistant for this assignment. Ask me any doubts related to **"${work.title}"** or **${work.subject}**. I will explain in simple language!`,
          timestamp: new Date().toISOString()
        });
      }
      setChatHistory(formattedLogs);
    }
  }, [workId, currentUser, work]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  if (!work) {
    return (
      <div className="p-8 text-center text-slate-600 max-w-md mx-auto">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold">Homework assignment not found</h3>
        <Button onClick={() => navigate(-1)} className="mt-4">Go Back</Button>
      </div>
    );
  }

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !currentUser || isAiLoading) return;

    const userText = question.trim();
    setQuestion('');
    
    const userMsg: ChatMessage = {
      sender: 'user',
      text: userText,
      timestamp: new Date().toISOString()
    };
    
    setChatHistory(prev => [...prev, userMsg]);
    setIsAiLoading(true);

    // Simulate AI response delay
    setTimeout(() => {
      try {
        const answerText = AiService.solveDoubt(work, userText);
        
        // Log query securely in database
        Database.addChatLog(currentUser.id, work.id, userText, answerText);
        
        const aiMsg: ChatMessage = {
          sender: 'ai',
          text: answerText,
          timestamp: new Date().toISOString()
        };

        setChatHistory(prev => [...prev, aiMsg]);
      } catch (err: any) {
        showToast('Error getting AI answer. Please retry.', 'error');
      } finally {
        setIsAiLoading(false);
      }
    }, 850);
  };

  return (
    <div className="flex-1 p-6 max-w-6xl mx-auto w-full flex flex-col h-[100vh] lg:h-[calc(100vh-64px)] animate-entrance">
      {/* Back Header */}
      <div className="flex-shrink-0 flex items-center justify-between mb-6">
        <button 
          onClick={() => navigate(-1)}
          className="text-sm text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <span className="text-xs bg-indigo-50 border border-indigo-100 text-indigo-755 font-semibold px-2.5 py-1 rounded">
          {targetClass?.name} • {work.subject}
        </span>
      </div>

      {/* Dual Pane Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 overflow-y-auto lg:overflow-hidden pb-4">
        
        {/* Left Pane: Homework Information */}
        <div className="lg:col-span-6 flex flex-col gap-6 overflow-y-auto pr-1">
          
          {/* Homework Detail Card */}
          <Card className="flex-shrink-0">
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 leading-tight mb-2">
              {work.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500 mb-5">
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Published by: <span className="font-bold text-slate-800">{teacher?.name}</span>
              </span>
              {work.due_date && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Due Date: <span className="font-bold text-rose-600">{work.due_date}</span>
                </span>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 mb-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Assignment Description</h4>
              <p className="text-slate-650 text-sm leading-relaxed whitespace-pre-line">{work.description}</p>
            </div>

            {work.instructions && (
              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Instructions</h4>
                <p className="text-slate-600 text-xs leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3 italic">
                  "{work.instructions}"
                </p>
              </div>
            )}
          </Card>

          {/* Attachments Card */}
          {(work.file_name || work.video_url) && (
            <Card className="flex-shrink-0">
              <h3 className="text-sm font-bold text-slate-805 mb-3 uppercase tracking-wider">Reference Attachments</h3>
              <div className="space-y-3">
                {work.file_name && (
                  <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-slate-50/50 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2.5 truncate">
                      <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <div className="truncate">
                        <p className="text-xs font-semibold text-slate-700 truncate leading-snug">{work.file_name}</p>
                        <p className="text-[10px] text-slate-450 leading-none mt-0.5">Attached Worksheet Document</p>
                      </div>
                    </div>
                    <a 
                      href={work.file_url || '#'} 
                      download={work.file_name || 'homework-attachment'}
                      className="text-xs font-bold text-school-600 hover:text-school-700 select-none flex items-center gap-0.5"
                    >
                      Download <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}

                {work.video_url && (
                  <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-indigo-50/20 hover:bg-indigo-50/30 transition-colors">
                    <div className="flex items-center gap-2.5 truncate">
                      <Video className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                      <div className="truncate">
                        <p className="text-xs font-semibold text-slate-700 truncate leading-snug">Study Explainer Video</p>
                        <p className="text-[10px] text-slate-450 leading-none mt-0.5 truncate">{work.video_url}</p>
                      </div>
                    </div>
                    <a 
                      href={work.video_url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs font-bold text-indigo-650 hover:text-indigo-755 select-none flex items-center gap-0.5"
                    >
                      Watch <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </Card>
          )}

        </div>

        {/* Right Pane: AI Doubt Solver Chat Panel */}
        <div className="lg:col-span-6 flex flex-col h-full bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-sm min-h-[450px]">
          
          {/* Chat Panel Header */}
          <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-school-100 text-school-600 rounded-lg flex items-center justify-center font-bold">
                <Bot className="w-5 h-5 animate-pulse text-school-600" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 leading-none flex items-center gap-1">
                  AI Study Assistant <Sparkles className="w-3.5 h-3.5 text-school-500" />
                </h3>
                <span className="text-[10px] text-emerald-600 font-semibold tracking-wide uppercase mt-0.5 block">
                  Online doubts portal
                </span>
              </div>
            </div>
            
            <span className="text-[10px] text-slate-400 font-medium leading-none">
              Context: {work.subject}
            </span>
          </div>

          {/* Message Thread */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/30">
            {chatHistory.map((msg, index) => {
              const isAi = msg.sender === 'ai';
              return (
                <div 
                  key={index}
                  className={`flex items-start gap-2.5 max-w-[85%] ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
                >
                  <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center border text-[10px] font-bold ${
                    isAi 
                      ? 'bg-school-50 border-school-100 text-school-650' 
                      : 'bg-indigo-650 border-indigo-700 text-white'
                  }`}>
                    {isAi ? <Bot className="w-3.5 h-3.5 text-school-550" /> : <User className="w-3.5 h-3.5" />}
                  </div>

                  <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm border ${
                    isAi 
                      ? 'bg-white border-slate-200/80 text-slate-700 rounded-tl-xs' 
                      : 'bg-indigo-600 border-indigo-700 text-white rounded-tr-xs'
                  }`}>
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>
                </div>
              );
            })}

            {isAiLoading && (
              <div className="flex items-start gap-2.5 mr-auto max-w-[80%]">
                <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center bg-school-50 border border-school-100 text-school-600">
                  <Bot className="w-3.5 h-3.5 animate-bounce" />
                </div>
                <div className="p-3 bg-white border border-slate-205/80 text-slate-400 text-xs rounded-2xl rounded-tl-xs shadow-sm flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  <span>AI Solver thinking...</span>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Input Form */}
          <form 
            onSubmit={handleSendQuestion}
            className="p-4 border-t border-slate-100 bg-white flex items-center gap-3.5"
          >
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a doubt about Coulomb forces, formulas, etc..."
              disabled={isAiLoading}
              className="flex-grow px-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-school-500/20 focus:border-school-500 bg-white"
            />
            <Button
              type="submit"
              variant="primary"
              disabled={isAiLoading || !question.trim()}
              className="px-3.5 py-2 flex items-center justify-center bg-school-600 text-white rounded-lg cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>

        </div>

      </div>
    </div>
  );
};
