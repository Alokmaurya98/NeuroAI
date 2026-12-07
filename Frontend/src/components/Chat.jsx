import "./Chat.css";
import React, { useContext, useState, useEffect } from "react";
import { MyContext } from "../MyContext.jsx";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

const STARTER_PROMPTS = [
    {
        tag: "Concepts",
        icon: "fa-solid fa-layer-group",
        prompt: "Explain how async/await works under the hood in JavaScript",
    },
    {
        tag: "Architecture",
        icon: "fa-solid fa-diagram-project",
        prompt: "Compare REST APIs and GraphQL with practical trade-offs",
    },
    {
        tag: "Algorithms",
        icon: "fa-solid fa-code",
        prompt: "Break down binary search step by step with time complexity",
    },
];

function Chat({ onSelectPrompt }) {
    const { newChat, prevChats, reply } = useContext(MyContext);
    const [latestReply, setLatestReply] = useState(null);
    const [isTyping, setIsTyping] = useState(false);

    useEffect(() => {
        if (reply === null) {
            setLatestReply(null); // prevchat load
            setIsTyping(false);
            return;
        }

        if (typeof reply !== "string") return;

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

    const hasMessages = Array.isArray(prevChats) && prevChats.length > 0;

    return (
        <div className={`chatContainer ${newChat && !hasMessages ? "welcome" : ""}`}>
            {newChat && !hasMessages && (
                <section className="welcomeStage" aria-label="Welcome to NeuroAI">
                    <span className="welcomeEyebrow">
                        <span className="eyebrowDot" aria-hidden="true"></span>
                        AI Learning Workspace
                    </span>
                    <h1 className="welcomeTitle">Ask anything. Understand clearly.</h1>
                    <p className="welcomeLead">
                        Explore concepts, trace code, and ask follow-ups in one focused thread.
                    </p>
                    <div className="starterGrid">
                        {STARTER_PROMPTS.map((item) => (
                            <button
                                key={item.tag}
                                type="button"
                                className="starterCard"
                                onClick={() => onSelectPrompt?.(item.prompt)}
                            >
                                <div className="starterTop">
                                    <span className="starterTag">
                                        <i className={item.icon} aria-hidden="true"></i>
                                        {item.tag}
                                    </span>
                                    <i className="fa-solid fa-arrow-right starterArrow" aria-hidden="true"></i>
                                </div>
                                <span className="starterText">{item.prompt}</span>
                            </button>
                        ))}
                    </div>
                </section>
            )}

            {hasMessages && (
                <div className="chats">
                    {prevChats.slice(0, -1).map((chat, idx) => (
                        <div className={chat.role === "user" ? "userDiv" : "gptDiv"} key={idx}>
                            {chat.role === "assistant" && (
                                <div className="avatar gptAvatar" aria-hidden="true">
                                    AI
                                </div>
                            )}
                            {chat.role === "user" ? (
                                <>
                                    <p className="userMessage">{chat.content}</p>
                                    <div className="avatar userAvatar" aria-hidden="true">
                                        U
                                    </div>
                                </>
                            ) : (
                                <div className="gptMessage">
                                    <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                                        {chat.content}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </div>
                    ))}

                    <div className={`gptDiv ${isTyping ? "typing" : ""}`} key="latest-gpt">
                        <div className="avatar gptAvatar" aria-hidden="true">
                            AI
                        </div>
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
                </div>
            )}
        </div>
    );
}

export default Chat;
