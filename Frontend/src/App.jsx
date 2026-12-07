import './App.css'
import Sidebar from './components/Sidebar.jsx'
import ChatWindow from './components/ChatWindow.jsx'
import { MyContext } from './MyContext.jsx';
import { useState } from 'react';
import { v4 as uuidv1 } from 'uuid';

function App() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]); //stores all chats of curr threads
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    newChat, setNewChat,
    prevChats, setPrevChats,
    allThreads, setAllThreads
  }; 

  return (
    <div className='app'>
      <MyContext.Provider value={providerValues}>
          <Sidebar
            mobileOpen={mobileSidebarOpen}
            onClose={() => setMobileSidebarOpen(false)}
          />
          {mobileSidebarOpen && (
            <button
              type="button"
              className="mobileBackdrop"
              aria-label="Close navigation menu"
              onClick={() => setMobileSidebarOpen(false)}
            />
          )}
          <ChatWindow
            onOpenSidebar={() => setMobileSidebarOpen(true)}
          />
        </MyContext.Provider>
    </div>
  )
}

export default App