import { useContext } from "react";
import { createContext } from "react";
import { useState } from "react";
import React from "react";

const ChatContext = createContext();


export const ChatProvider = ({ children }) => {


    const [roomId, setRoomId] = useState([]);
    const [currentUser, setCurrentUser] = useState("");
    const[connected, setConnected] = useState(false);

    return (
        <ChatContext.Provider value={{roomId, setRoomId, currentUser, setCurrentUser, connected, setConnected}}>
            {children}
        </ChatContext.Provider>
    );

}
const useChatContext = () => useContext(ChatContext);


export default useChatContext;