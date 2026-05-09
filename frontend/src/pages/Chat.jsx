import { useNavigate } from 'react-router-dom'
import { useState } from "react";
import ChatWidget from "../components/layout/Chat_widget"

function ChatPage() {
  const navigate = useNavigate()

  return (
    <>
      <ChatWidget />
    </>
  )
} 
export default ChatPage