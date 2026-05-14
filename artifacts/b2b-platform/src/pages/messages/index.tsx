import { useState } from "react";
import { useListMessages, useCreateMessage } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, User } from "lucide-react";
import { format } from "date-fns";

export default function MessagesList() {
  const { user } = useAuth();
  const { data: messages, isLoading } = useListMessages();
  const createMessage = useCreateMessage();
  const [content, setContent] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !user) return;
    
    try {
      // In a real app we'd select a recipient. Here we just demo sending a message.
      await createMessage.mutateAsync({
        data: {
          senderId: user.id,
          content,
        }
      });
      setContent("");
      // Real app would invalidate messages query here
    } catch (e) {
      // Handle error
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="text-muted-foreground">Communicate with buyers and suppliers.</p>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardHeader className="border-b border-border py-3">
          <CardTitle className="text-base">Inbox</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1 p-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-12 w-64 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            ) : messages && messages.length > 0 ? (
              <div className="space-y-6">
                {messages.map(msg => {
                  const isMe = msg.senderId === user?.id;
                  return (
                    <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                      <div className="h-8 w-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[70%]`}>
                        <div className="flex items-baseline gap-2 mb-1">
                          <span className="text-sm font-medium">{isMe ? 'You' : msg.senderName || 'Unknown User'}</span>
                          <span className="text-xs text-muted-foreground">{format(new Date(msg.createdAt), "h:mm a")}</span>
                        </div>
                        <div className={`p-3 rounded-lg text-sm ${isMe ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-muted rounded-tl-none'}`}>
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                No messages yet.
              </div>
            )}
          </ScrollArea>
          <div className="p-4 border-t border-border bg-card">
            <form onSubmit={handleSend} className="flex gap-2">
              <Input 
                value={content} 
                onChange={(e) => setContent(e.target.value)} 
                placeholder="Type your message..." 
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={!content.trim() || createMessage.isPending}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
