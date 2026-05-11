import { useState } from "react";
import "./layout_styles/Chat.css";

const chats = [
  {
    id: 1,
    name: "Chat 1",
    messages: [
      { from: "user_to", text: "Hello 👋" },
      { from: "user_us", text: "Bye 👋" },
    ],
  },
  {
    id: 2,
    name: "Chat 2",
    messages: [
      { from: "user_to", text: "Hello 👋" },
    ],
  },
  {
    id: 3,
    name: "Chat 3",
    messages: [
      { from: "user_to", text: "Hello 👋" },
    ],
  },
];

function ChatWidget() {
    const [open, setOpen] = useState(false);
    const [selectedChat, setSelectedChat] = useState(chats[0]);

    if (!open) {
        return (
        <button
            className="chat-button"
            onClick={() => setOpen(true)}
        >
            Chat
        </button>
        )
    }

    return (
        <div className="chat-overlay">
            <div className="chat-window">
                <div className="chat-sidebar">

                    <div className="sidebar-header">
                        Chats
                    </div>

                    <div className="chat-list">
                        {chats.map((chat) => (
                            <button
                                key={chat.id}
                                className={`chat-item ${
                                selectedChat.id === chat.id
                                    ? "active"
                                    : ""
                                }`}
                                onClick={() => setSelectedChat(chat)}
                            >
                                {chat.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="chat-main">

                    <div className="chat-header">
                        <h3>{selectedChat.name}</h3>

                        <button
                        className="close-btn"
                        onClick={() => setOpen(false)}
                        >
                            X   
                        </button>
                    </div>

                    <div className="chat-messages">
                        {selectedChat.messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`message ${msg.from}`}
                        >
                            {msg.text}
                        </div>
                        ))}
                    </div>

                    <div className="chat-input">
                        <input
                        type="text"
                        placeholder="Type a message..."
                        />

                        <button>Send</button>
                    </div>
                </div>
            </div>
        </div>
    )
}
export default ChatWidget