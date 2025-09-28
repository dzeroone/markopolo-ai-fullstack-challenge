'use client'

import DropdownSelect from "@/components/dropdown-select";
import EditableInput from "@/components/editable-input";
import { GoogleAdsIcon, GoogleTagManagerIcon, MetaIcon, ShopifyIcon } from "@/components/icons";
import MarkdownContainer from "@/components/markdown-container";
import { RequestError, ServerError } from "@/lib/errors";
import { cn } from "@/lib/utils";
import { EventStreamContentType, fetchEventSource } from "@microsoft/fetch-event-source";
import { AntennaIcon, AtSignIcon, CodeIcon, FacebookIcon, GlobeIcon, MailIcon, MessageCircleIcon, MicIcon } from "lucide-react";
import { FormEvent, useCallback, useRef, useState } from "react";

const ALL_SOURCES = [
  {
    title: "Google tag manager",
    icon: GoogleTagManagerIcon
  },{
    title: "Facebook Pixel",
    icon: MetaIcon
  },{
    title: "Google Ads Tag",
    icon: GoogleAdsIcon
  },{
    title: "Facebook Page",
    icon: FacebookIcon
  },{
    title: "Website",
    icon: GlobeIcon
  },{
    title: "Shopify",
    icon: ShopifyIcon
  },
]
const ALL_CHANNELS = [
  {
    title: "Email",
    icon: AtSignIcon
  },{
    title: "SMS",
    icon: MailIcon
  },{
    title: "Messenger",
    icon: MessageCircleIcon
  },{
    title: "WhatsApp",
    icon: GlobeIcon
  },{
    title: "Voice",
    icon: MicIcon
  },
]

type Message = {
  sender: string
  text: string
}

export default function Home() {
  const [selectedSources, setSelectedSources] = useState<number[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<number[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  const formRef = useRef<HTMLFormElement>(null)
  const messageContainerRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = useCallback(() => {
    window?.scrollTo({
      behavior: 'smooth',
      top: messageContainerRef.current?.scrollHeight
    })
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    setIsStreaming(true)
    // 1. Add User Message
    const userMessage = input;
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setInput('');

    // 2. Add System Thinking Message
    const thinkingMessage = {
      sender: 'system',
      text: `Analyzing user sources from ${selectedSources.map(si => ALL_SOURCES[si].title).join(', ')}...\n\n`,
    };
    setMessages(prev => [...prev, thinkingMessage]);

    try {
      await fetchEventSource('/api/invoke-ai', {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sources: selectedSources.map(sourceIndex => ALL_SOURCES[sourceIndex].title),
          channels: selectedChannels.map(channelIndex => ALL_CHANNELS[channelIndex].title),
          userPrompt: input
        }),
        async onopen(response) {
          if (response.ok && response.headers.get('content-type') === EventStreamContentType) {
            return; // everything's good
          } else if (response.status >= 400 && response.status < 500 && response.status !== 429) {
            // client-side errors are usually non-retriable:
            throw new RequestError();
          } else {
            throw new ServerError();
          }
        },
        onmessage(msg) {
          // if the server emits an error message, throw an exception
          // so it gets handled by the onerror callback below:
          // if (msg.event === 'FatalError') {
          //     throw new FatalError(msg.data);
          // }

          setMessages(messages => {
            const message = msg.data
            
            const newMessages = [...messages]
            const lastMessage = newMessages[newMessages.length - 1]
            newMessages[newMessages.length - 1] = {
              ...lastMessage,
              text: lastMessage.text+message + '\n'
            }

            // lastMessage.text += message
            return newMessages
          })

          scrollToBottom()
        },
        onclose() {
          // if the server closes the connection unexpectedly, retry:
          // throw new RetriableError();
        },
        onerror(err) {
          throw err; // rethrow to stop the operation
          // if (err instanceof RequestError) {
          //   throw err; // rethrow to stop the operation
          // } else {
          //     // do nothing to automatically retry. You can also
          //     // return a specific retry interval here.
          // }
        }
      });
    }catch(e) {
      console.error(e)
    }finally {
      setIsStreaming(false)
    }
  };

  return (
    <div className="p-6 pb-0 h-screen text-gray-800">
      <div className="mx-auto size-full max-w-screen-md px-md md:px-lg">
        <div className="h-full flex flex-col">
          {messages.length ? (
            <div className="flex flex-col flex-1">
              {/* Message Area */}
              <div ref={messageContainerRef} className="flex-1 overflow-y-auto pb-[calc(var(--spacing)*40)] space-y-4">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-4xl p-3 rounded-xl shadow ${
                        msg.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-white text-gray-800 rounded-tl-none border border-gray-200 whitespace-pre-wrap'
                      }`} 
                    ><MarkdownContainer onRenderCompleted={scrollToBottom}>{msg.text}</MarkdownContainer></div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Input Area */}
          <div className={cn("grow w-full max-w-screen-md px-md md:px-lg mx-auto flex flex-col justify-center bg-white", messages.length && "fixed bottom-4")}>
            <div className="p-4 border rounded relative">
              {!messages.length ? (
                <div className="absolute bottom-full mb-10 left-1/2 -translate-x-1/2"><span className="text-5xl">Markopolo</span></div>
              ) : null}
              <div>
                <form ref={formRef} onSubmit={handleSubmit} className="max-w-4xl mx-auto">
                  <EditableInput
                    value={input}
                    onValueChange={(v) => {
                      setInput(v)
                    }}
                    onKeyDown={e => {
                      if((e.key === "Enter") && !e.shiftKey) {
                        e.preventDefault()
                        formRef.current?.requestSubmit()
                      }
                    }}
                    placeholder="Ask anything"
                    className="min-h-16"
                    disabled={isStreaming}
                  />
                </form>
              </div>
              <div className="flex flex-row justify-between items-center">
                <div>
                  <span className="text-sm text-muted-foreground">&copy; najmul.hosain@ongshok.com</span>
                </div>
                <div className="flex">
                  <DropdownSelect
                    title="Sources"
                    items={ALL_SOURCES}
                    value={selectedSources}
                    emptyIcon={<CodeIcon />}
                    onSelect={(e, index) => { 
                      e.preventDefault()
                      let activeIndex = selectedSources.indexOf(index)
                      if(activeIndex > -1) {
                        setSelectedSources(state => {
                          let newState = [...state]
                          newState.splice(activeIndex, 1)
                          return newState
                        })
                      }else{
                        setSelectedSources(state => [...state, index])
                      }
                    }}
                  />
                  <DropdownSelect
                    title="Channels"
                    items={ALL_CHANNELS}
                    value={selectedChannels}
                    emptyIcon={<AntennaIcon />}
                    onSelect={(e, index) => { 
                      e.preventDefault()
                      let activeIndex = selectedChannels.indexOf(index)
                      if(activeIndex > -1) {
                        setSelectedChannels(state => {
                          let newState = [...state]
                          newState.splice(activeIndex, 1)
                          return newState
                        })
                      }else{
                        setSelectedChannels(state => [...state, index])
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}