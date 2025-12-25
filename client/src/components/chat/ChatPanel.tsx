import { useState, useRef, useEffect } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { sendChatMessage, clearChatHistory, removeChatFile, type UploadedFile } from '@/api/resumeApi';
import { Button } from '@/components/ui';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  files?: string[];
}

interface ChatPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

const ACCEPTED_FILE_TYPES = '.pdf,.json,.doc,.docx';

export function ChatPanel({ isOpen, onToggle }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resume = useResumeStore((state) => state.resume);
  const setResume = useResumeStore((state) => state.setResume);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setPendingFiles((prev) => [...prev, ...files]);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removePendingFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveUploadedFile = async (filename: string) => {
    if (!resume) return;
    try {
      await removeChatFile(resume.id, filename);
      setUploadedFiles((prev) => prev.filter((f) => f.filename !== filename));
    } catch (error) {
      console.error('Failed to remove file:', error);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && pendingFiles.length === 0) || !resume || isLoading) return;

    const messageContent = input.trim();
    const filesToSend = [...pendingFiles];

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: messageContent || `Uploaded ${filesToSend.length} file(s)`,
      files: filesToSend.map((f) => f.name),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setPendingFiles([]);
    setIsLoading(true);

    try {
      const response = await sendChatMessage(
        resume.id,
        messageContent || 'I have uploaded files for context. Please acknowledge.',
        filesToSend.length > 0 ? filesToSend : undefined
      );

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.response,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Update uploaded files list
      if (response.uploadedFiles) {
        setUploadedFiles(response.uploadedFiles);
      }

      // Update resume if it was modified
      if (response.updatedResume) {
        setResume(response.updatedResume);
      }
    } catch (error) {
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Failed to send message'}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearHistory = async () => {
    if (!resume) return;
    try {
      await clearChatHistory(resume.id);
      setMessages([]);
      setUploadedFiles([]);
      setPendingFiles([]);
    } catch (error) {
      console.error('Failed to clear chat history:', error);
    }
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf':
        return '📄';
      case 'json':
        return '📋';
      case 'doc':
      case 'docx':
        return '📝';
      default:
        return '📁';
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className={`fixed top-1/2 -translate-y-1/2 z-50 bg-indigo-600 text-white p-2 rounded-l-lg shadow-lg hover:bg-indigo-700 transition-all ${
          isOpen ? 'right-80' : 'right-0'
        }`}
        title={isOpen ? 'Close chat' : 'Open AI Assistant'}
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
          </svg>
        )}
      </button>

      {/* Chat Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white border-l border-slate-200 shadow-xl transform transition-transform duration-300 z-40 flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="font-semibold text-slate-800">AI Assistant</h2>
            <p className="text-xs text-slate-500">Ask me to update your resume</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClearHistory} title="Clear chat">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </Button>
        </div>

        {/* Uploaded Files Bar */}
        {uploadedFiles.length > 0 && (
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200">
            <p className="text-xs text-slate-500 mb-1">Context files:</p>
            <div className="flex flex-wrap gap-1">
              {uploadedFiles.map((file) => (
                <span
                  key={file.filename}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200 rounded text-xs text-slate-600"
                >
                  {getFileIcon(file.filename)}
                  <span className="max-w-[100px] truncate">{file.filename}</span>
                  <button
                    onClick={() => handleRemoveUploadedFile(file.filename)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-slate-400 text-sm py-8">
              <p>Hi! I can help you update your resume.</p>
              <p className="mt-2">Try asking:</p>
              <ul className="mt-2 space-y-1 text-xs">
                <li>"Update my name to John Doe"</li>
                <li>"Add a job at Google as Software Engineer"</li>
                <li>"Add Python to my skills"</li>
              </ul>
              <p className="mt-4 text-xs border-t border-slate-200 pt-4">
                You can also upload PDF, JSON, or Word files to provide context!
              </p>
            </div>
          )}
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  message.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                {message.files && message.files.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-1">
                    {message.files.map((file, i) => (
                      <span key={i} className="text-xs opacity-75">
                        {getFileIcon(file)} {file}
                      </span>
                    ))}
                  </div>
                )}
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 rounded-lg px-3 py-2 text-sm text-slate-800">
                <div className="flex items-center gap-1">
                  <span className="animate-bounce">.</span>
                  <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>.</span>
                  <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>.</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Pending Files */}
        {pendingFiles.length > 0 && (
          <div className="px-4 py-2 border-t border-slate-200 bg-slate-50">
            <p className="text-xs text-slate-500 mb-1">Files to send:</p>
            <div className="flex flex-wrap gap-1">
              {pendingFiles.map((file, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-100 border border-indigo-200 rounded text-xs text-indigo-700"
                >
                  {getFileIcon(file.name)}
                  <span className="max-w-[100px] truncate">{file.name}</span>
                  <button
                    onClick={() => removePendingFile(index)}
                    className="text-indigo-400 hover:text-red-500"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            onChange={handleFileSelect}
            multiple
            className="hidden"
          />
          <div className="flex gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
              title="Attach file (PDF, JSON, DOC)"
              disabled={isLoading || !resume}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8 4a3 3 0 00-3 3v4a5 5 0 0010 0V7a1 1 0 112 0v4a7 7 0 11-14 0V7a5 5 0 0110 0v4a3 3 0 11-6 0V7a1 1 0 012 0v4a1 1 0 102 0V7a3 3 0 00-3-3z" clipRule="evenodd" />
              </svg>
            </button>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              rows={2}
              disabled={isLoading || !resume}
            />
            <Button
              variant="primary"
              onClick={handleSend}
              disabled={(!input.trim() && pendingFiles.length === 0) || isLoading || !resume}
              className="self-end"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </Button>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Supports PDF, JSON, DOC files
          </p>
        </div>
      </div>
    </>
  );
}
