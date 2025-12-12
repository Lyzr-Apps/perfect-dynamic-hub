'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { IoSend, IoChatbubbleEllipses, IoAdd, IoPersonCircle } from 'react-icons/io5'
import { RiRobot2Fill } from 'react-icons/ri'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const AGENT_ID = '693c1d6c7836e33f02342f09'

const suggestedQuestions = [
  "What can you help me with?",
  "Tell me something interesting",
  "How does this chat work?"
]

export default function SmartChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substring(7)}`)
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: messageText.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText.trim(),
          agent_id: AGENT_ID,
          session_id: sessionId
        })
      })

      const data = await response.json()

      const assistantContent = data.response?.message
        ?? data.response?.content
        ?? data.response?.text
        ?? data.response?.result
        ?? (typeof data.response === 'string' ? data.response : null)
        ?? (data.response?.success === false ? data.raw_response : null)
        ?? data.raw_response
        ?? 'I apologize, but I could not generate a response. Please try again.'

      const assistantMessage: Message = {
        id: `assistant_${Date.now()}`,
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleNewChat = () => {
    setMessages([])
    setSessionId(`session_${Date.now()}_${Math.random().toString(36).substring(7)}`)
    setInput('')
    inputRef.current?.focus()
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
            <IoChatbubbleEllipses className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Smart Chat Assistant</h1>
            <p className="text-xs text-slate-500">Powered by AI</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNewChat}
          className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 hover:border-indigo-300"
        >
          <IoAdd className="w-4 h-4" />
          New Chat
        </Button>
      </header>

      {/* Chat Container */}
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto p-4">
        <Card className="flex-1 flex flex-col bg-white shadow-lg border-slate-200 overflow-hidden">
          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            {messages.length === 0 ? (
              /* Empty State */
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center mb-6">
                  <RiRobot2Fill className="w-10 h-10 text-indigo-600" />
                </div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">
                  Welcome to Smart Chat Assistant
                </h2>
                <p className="text-slate-500 mb-8 max-w-md">
                  I am here to help answer your questions and have meaningful conversations.
                  What would you like to talk about?
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {suggestedQuestions.map((question, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={() => sendMessage(question)}
                      className="text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50"
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              /* Message List */
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <div key={message.id}>
                    <div
                      className={`flex gap-3 ${
                        message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      {/* Avatar */}
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          message.role === 'user'
                            ? 'bg-indigo-600'
                            : 'bg-slate-200'
                        }`}
                      >
                        {message.role === 'user' ? (
                          <IoPersonCircle className="w-5 h-5 text-white" />
                        ) : (
                          <RiRobot2Fill className="w-4 h-4 text-slate-600" />
                        )}
                      </div>

                      {/* Message Bubble */}
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                          message.role === 'user'
                            ? 'bg-indigo-600 text-white rounded-tr-md'
                            : 'bg-slate-100 text-slate-900 rounded-tl-md'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                          {message.content}
                        </p>
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div
                      className={`mt-1 text-xs text-slate-400 ${
                        message.role === 'user' ? 'text-right mr-11' : 'ml-11'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </div>

                    {/* Separator between message groups */}
                    {index < messages.length - 1 &&
                      messages[index + 1].role !== message.role && (
                        <Separator className="my-4 bg-slate-100" />
                      )}
                  </div>
                ))}

                {/* Loading Indicator */}
                {isLoading && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                      <RiRobot2Fill className="w-4 h-4 text-slate-600" />
                    </div>
                    <div className="bg-slate-100 rounded-2xl rounded-tl-md px-4 py-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          {/* Input Area */}
          <div className="border-t border-slate-200 p-4 bg-slate-50">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                disabled={isLoading}
                maxLength={2000}
                className="flex-1 bg-white border-slate-200 focus:border-indigo-400 focus:ring-indigo-400 rounded-xl"
              />
              <Button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <IoSend className="w-5 h-5" />
              </Button>
            </form>
            <p className="text-xs text-slate-400 mt-2 text-center">
              Press Enter to send your message
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}
