import React, { use, useEffect } from 'react'
import { MdAttachFile, MdSend } from 'react-icons/md'
import { useState } from 'react';
import { useRef } from 'react';
import useChatContext from '../context/ChatContext';
import { useNavigate } from 'react-router-dom';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';
import { baseURL } from '../config/AxiosHelper';
import { toast } from 'react-hot-toast';
import { getMessagesApi } from '../services/RoomService';
import timeAgo from '../config/helper';


const ChatPage = () => {


  const {roomId,currentUser,connected,setConnected,setCurrentUser,setRoomId} = useChatContext()
  

  const navigate = useNavigate();
  useEffect(() => {
    if (!connected) {
      navigate('/');
    }
  },[connected, roomId, currentUser]);


const [message, setMessage] = useState([]);


const[input, setInput] = useState("");
const[stompClient, setStompClient] = useState(null);



const inputRef = useRef(null);
const chatBoxRef = useRef(null);



// load messages
useEffect(() => {
  async function loadMessages() {
    try {
      const messages = await getMessagesApi(roomId);
      setMessage(messages);
    } catch (error) {
      
    }
  }
  if(connected)
      loadMessages();

}, [roomId]);


//scroll to bottom when messages change
useEffect(() => {
  if (chatBoxRef.current) {
    chatBoxRef.current.scroll({
      top: chatBoxRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }
}, [message]);



//stomp client connection
    // subscribe to room

    useEffect(() => {

      const connectWebSocket = () => {
        // WebSocket connection logic here

        //SockJs
        const socket = new SockJS(`${baseURL}/chat`);

        // Stomp client over SockJS
        const client = Stomp.over(socket);
        client.connect({},()=>{

          setStompClient(client);

          toast.success("Connected successfully");

          client.subscribe(`/topic/room/${roomId}`, (message) => {
            console.log("Message received:", message.body);
            const newMessage = JSON.parse(message.body);
            setMessage((prev) => [...prev, newMessage]);
          });
        });
      };


      if(connected){
        connectWebSocket();
      }
    }, [roomId]);



//send message function

const sendMessage = () => {
  const text = input.trim();
  if (!stompClient || !connected || !text) return;

  const newMsg = {
    sender: currentUser,
    content: text,
    roomId,
  };

  stompClient.send(`/app/sendMessage/${roomId}`, {}, JSON.stringify(newMsg));


  setInput("");
};


const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage(); // your function that sends the message
    }
};



//handle logout
const handleLogOut = () => {
  stompClient.disconnect();
  setConnected(false);
  setCurrentUser("");
  setRoomId("");
  navigate('/');
}



  return (
    <div className=''>


        {/* Header Portion */}
        <header className='dark:border-gray-700 dark:bg-gray-900 py-5 items-center flex justify-around fixed w-full'>


            {/* room name container */}
            <div>
                <h1 className='text-xl font-semibold'>Room: <span>{roomId}</span></h1>
            </div>



            {/* username container */}
            <div>

                <h1 className='text-xl font-semibold'>
                    User: <span>{currentUser}</span>
                </h1>
            </div>


            {/* button: leave room */}
            <div>

                <button onClick={handleLogOut} className='dark:bg-red-500 dark:hover:bg-red-700 px-3 py-2 rounded-full flex'>Leave Room</button>
            </div>


        </header>



        {/* Message Content */}

        <main
        ref={chatBoxRef}
         className='py-20 px-10 w-2/3 dark:bg-slate-600 mx-auto h-screen overflow-y-auto'>
            
            


                {message.map((message, index) => (
                   <div key={index} className={`flex ${(message.sender ===  currentUser)?"justify-end":"justify-start"}`}>
                     <div className={`my-2 p-2 max-w-xs rounded-3xl ${(message.sender === currentUser)?"bg-blue-600":"bg-purple-600"}`}>

                        <div className='flex flex-row gap-2 h-14' >
                            <img className='h-10 w-10 rounded-full' src={"https://i.pravatar.cc/40"} alt="" />

                            <div className=' flex flex-col justify-center gap-1'>

                                <p className='text-sm font-bold'> {message.sender}</p>
                                <p> {message.content}</p>
                                <span className='text-xs text-gray-400'>{timeAgo(message.timeStamp)}</span>


                            </div>
                        </div>

                    </div>
                   </div>

            ))}
            
        </main>



        {/* input Messages Portion */}
        <div className=' fixed bottom-2 w-full h-12'>
            <div className='h-full flex items-center justify-between pr-2 gap-4 dark:border-gray-700 dark:bg-gray-900 w-1/2 mx-auto rounded-full'>
                <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                type="text"
                placeholder='Type your message here...' 
                className='dark:border-gray-700 dark:bg-gray-800 w-full rounded-full h-full outline-none px-5 py-2' />


              <div className='flex gap-4'>
                  <button className='dark:bg-purple-600 px-3 py-2 rounded-full flex justify-center items-center hover:dark:bg-purple-800 transition h-10 w-10'>
                    <MdAttachFile size={20}/>
                </button>

                  <button
                  onClick={sendMessage}
                  className='dark:bg-blue-600 px-3 py-2 rounded-full flex justify-center items-center hover:dark:bg-blue-800 transition h-10 w-10'>
                    <MdSend size={20}/>
                </button>
              </div>

            </div>
        </div>

    </div>
  )
}

export default ChatPage
