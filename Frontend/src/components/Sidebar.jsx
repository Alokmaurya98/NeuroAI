/* eslint-disable react-hooks/exhaustive-deps */
import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "../MyContext.jsx";
import { v4 as uuidv4 } from "uuid";

function Sidebar({ mobileOpen = false, onClose }) {
    const {
        allThreads,
        setAllThreads,
        currThreadId,
        setNewChat,
        setPrompt,
        setReply,
        setCurrThreadId,
        setPrevChats,
    } = useContext(MyContext);

    const getAllThreads = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/thread`);
            const res = await response.json();
            const filteredData = res.map((thread) => ({
                threadId: thread.threadId,
                title: thread.title,
            }));
            setAllThreads(filteredData);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        getAllThreads();
    }, [currThreadId]);

    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv4());
        setPrevChats([]);
    };

    const changeThread = async (newThreadId) => {
        setCurrThreadId(newThreadId);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/thread/${newThreadId}`);
            const res = await response.json();
            console.log(res);
            setPrevChats(res.messages);
            setNewChat(false);
            setReply(null);
        } catch (err) {
            console.log(err);
        }
    };

    const deleteThread = async (threadId) => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/thread/${threadId}`, {
                method: "DELETE",
            });
            const res = await response.json();
            console.log(res);

            setAllThreads((prev) => prev.filter((thread) => thread.threadId !== threadId));

            if (threadId === currThreadId) {
                createNewChat();
            }
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <aside className={`sidebar ${mobileOpen ? "open" : ""}`} aria-label="Sidebar">
            <div className="sidebarTop">
                <div className="sidebarHeader">
                    <div className="sidebarBrand">
                        <img
                            src="/NeuroAI.png"
                            alt="NeuroAI logo"
                            className="logo"
                            width={30}
                            height={30}
                        />
                        <span className="sidebarBrandName">NeuroAI</span>
                    </div>
                    {onClose && (
                        <button
                            type="button"
                            className="sidebarCloseBtn"
                            onClick={onClose}
                            aria-label="Close sidebar"
                        >
                            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    className="newChatBtn"
                    onClick={() => {
                        createNewChat();
                        onClose?.();
                    }}
                >
                    <span className="newChatLabel">
                        <i className="fa-solid fa-plus" aria-hidden="true"></i>
                        New chat
                    </span>
                    <i className="fa-solid fa-pen-to-square newChatEditIcon" aria-hidden="true"></i>
                </button>
            </div>

            <nav className="historyNav" aria-label="Chat history">
                <div className="historySectionLabel">Conversations</div>
                {allThreads?.length === 0 ? (
                    <p className="historyEmpty">Your recent threads will appear here.</p>
                ) : (
                    <ul className="history">
                        {allThreads?.map((thread, idx) => {
                            const isActive = thread.threadId === currThreadId;
                            return (
                                <li
                                    key={thread.threadId || idx}
                                    className={`historyItem ${isActive ? "highlighted" : ""}`}
                                >
                                    <button
                                        type="button"
                                        className="threadBtn"
                                        onClick={() => {
                                            changeThread(thread.threadId);
                                            onClose?.();
                                        }}
                                        aria-current={isActive ? "page" : undefined}
                                        title={thread.title}
                                    >
                                        <i className="fa-regular fa-message threadIcon" aria-hidden="true"></i>
                                        <span className="threadTitle">{thread.title}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="deleteThreadBtn"
                                        aria-label={`Delete ${thread.title || "conversation"}`}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteThread(thread.threadId);
                                        }}
                                    >
                                        <i className="fa-solid fa-trash" aria-hidden="true"></i>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </nav>

            <div className="sign">
                <p>Made with &hearts; by Alok</p>
            </div>
        </aside>
    );
}

export default Sidebar;
