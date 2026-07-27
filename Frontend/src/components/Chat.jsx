import "./Chat.css";
import React, { useContext, useState, useEffect } from "react";
import { MyContext } from "../MyContext.jsx";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

function Chat() {
    const { newChat, prevChats, reply } = useContext(MyContext);
    const [latestReply, setLatestReply] = useState(null);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        if (reply === null) {
            setLatestReply(null); // prevchat load
            setIsTyping(false);
            return;
        }

        if (typeof reply !== 'string') return;

        setIsTyping(true);

        const content = reply.split(" "); // individual words

        let idx = 0;
        const interval = setInterval(() => {
            setLatestReply(content.slice(0, idx + 1).join(" "));

            idx++;
            if (idx >= content.length) {
                clearInterval(interval);
                setIsTyping(false);
            }
        }, 40);

        return () => clearInterval(interval);

    }, [reply]);

    return (
        <div className={`chatContainer ${newChat ? 'welcome' : ''}`}>
            {newChat && <h1>Hey Buddy! What's on your Mind Today</h1>}
            <div className="chats">
                {
                    (Array.isArray(prevChats) ? prevChats.slice(0, -1) : []).map((chat, idx) =>
                        <div className={chat.role === "user" ? "userDiv" : "gptDiv"} key={idx}>
                            {chat.role === "assistant" && <div className="avatar gptAvatar">AI</div>}
                            {
                                chat.role === "user" ?
                                    <>
                                        <p className="userMessage">{chat.content}</p>
                                        <div className="avatar userAvatar">U</div>
                                    </> :
                                    <div className="gptMessage">
                                        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                                            {chat.content}
                                        </ReactMarkdown>
                                    </div>
                            }
                        </div>
                    )
                }

                {
                    Array.isArray(prevChats) && prevChats.length > 0 && (
                        <div className={`gptDiv ${isTyping ? 'typing' : ''}`} key="latest-gpt">
                            <div className="avatar gptAvatar">AI</div>
                            <div className="gptMessage">
                                {isTyping ? (
                                    // Plain text while streaming — avoids re-parsing markdown/
                                    // re-running syntax highlighting on every 40ms tick, which
                                    // was the main cause of the blinking.
                                    <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>
                                        {latestReply !== null ? latestReply : ""}
                                    </p>
                                ) : (
                                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                                        {prevChats[prevChats.length - 1].content}
                                    </ReactMarkdown>
                                )}
                            </div>
                        </div>
                    )
                }
            </div>
        </div>
    )
}

export default Chat;