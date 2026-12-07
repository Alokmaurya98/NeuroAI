/* eslint-disable react-hooks/exhaustive-deps */
import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "../MyContext.jsx";
import { useContext, useState, useEffect, useRef } from "react";
import { ScaleLoader } from "react-spinners";

function ChatWindow({ onOpenSidebar }) {
    const { prompt, setPrompt, reply, setReply, currThreadId, setPrevChats, setNewChat } =
        useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);
    const inputRef = useRef(null);

    const getReply = async () => {
        setLoading(true);
        setNewChat(false);

        console.log("message ", prompt, " threadId ", currThreadId);
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: prompt,
                threadId: currThreadId,
            }),
        };

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/chat`, options);
            const res = await response.json();
            console.log(res);
            setReply(res.reply);
        } catch (err) {
            console.log(err);
        }
        setLoading(false);
    };

    // Append new chat to prevChats
    useEffect(() => {
        if (prompt && reply) {
            setPrevChats((prevChats) => [
                ...prevChats,
                {
                    role: "user",
                    content: prompt,
                },
                {
                    role: "assistant",
                    content: reply,
                },
            ]);
        }

        setPrompt("");
    }, [reply]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setIsOpen(false);
            }
        };

        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    };

    const handleSelectPrompt = (suggestedText) => {
        setPrompt(suggestedText);
        inputRef.current?.focus();
    };

    return (
        <main className="chatWindow">
            <header className="navbar">
                <div className="navLeft">
                    {onOpenSidebar && (
                        <button
                            type="button"
                            className="mobileMenuBtn"
                            onClick={onOpenSidebar}
                            aria-label="Open conversation history"
                        >
                            <i className="fa-solid fa-bars" aria-hidden="true"></i>
                        </button>
                    )}
                    <div className="navBrand">
                        <span className="navTitle">NeuroAI</span>
                        <span className="navBadge">
                            <span className="statusDot" aria-hidden="true"></span>
                            Ready
                        </span>
                    </div>
                </div>

                <div className="userIconDiv" ref={menuRef}>
                    <button
                        type="button"
                        className="userIcon"
                        onClick={handleProfileClick}
                        aria-expanded={isOpen}
                        aria-haspopup="menu"
                        aria-label="Account menu"
                    >
                        <i className="fa-solid fa-user" aria-hidden="true"></i>
                    </button>

                    {isOpen && (
                        <div className="dropDown" role="menu" aria-label="Account options">
                            <button type="button" className="dropDownItem" role="menuitem">
                                <i className="fa-solid fa-gear" aria-hidden="true"></i>
                                <span>Settings</span>
                            </button>
                            <button type="button" className="dropDownItem" role="menuitem">
                                <i className="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
                                <span>Upgrade plan</span>
                            </button>
                            <button type="button" className="dropDownItem" role="menuitem">
                                <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i>
                                <span>Log out</span>
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <Chat onSelectPrompt={handleSelectPrompt} />

            <div className="loaderSlot" aria-live="polite">
                {loading && (
                    <div className="loaderPill">
                        <ScaleLoader color="#FF6B35" loading={loading} height={16} width={3} />
                        <span>Generating response…</span>
                    </div>
                )}
            </div>

            <div className="chatInput">
                <div className="inputBox">
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Ask anything — concepts, code, or follow-ups..."
                        aria-label="Ask anything"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => (e.key === "Enter" ? getReply() : "")}
                    />
                    <button
                        type="button"
                        id="submit"
                        onClick={getReply}
                        aria-label="Send message"
                    >
                        <i className="fa-solid fa-arrow-up" aria-hidden="true"></i>
                    </button>
                </div>
                <p className="info">Press Enter to send · Powered by NeuroAI</p>
            </div>
        </main>
    );
}

export default ChatWindow;
