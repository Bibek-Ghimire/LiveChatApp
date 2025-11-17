import React from 'react'
import chatIcon from '../assets/chat.png'
import { useState } from 'react';
import toast from 'react-hot-toast';
import { createRoomApi } from '../services/RoomService';
import { joinChatApi } from '../services/RoomService';
import useChatContext from '../context/ChatContext';
import { useNavigate } from 'react-router';

const JoinCreateChat = () => {


    const [detail, setDetail] = useState({
        roomId:"",
        username:""
    });


    const {roomId, setRoomId, currentUser, setCurrentUser, connected, setConnected} = useChatContext();
    const navigate = useNavigate();


    function handleFormInputChange(event){
        setDetail({
            ...detail,
            [event.target.name]: event.target.value
        });
    }


    function validateForm(){
        if(detail.username === "" || detail.roomId === ""){
            toast.error("Invalid input");
            return false;
        }
        return true;
    }
    

    async function joinChat(){
        if(validateForm()){

            try {
                const room = await joinChatApi(detail.roomId);
                console.log(room);
                toast.success("Joined room successfully");
                setRoomId(detail.roomId);
                setCurrentUser(detail.username);
                setConnected(true);
                navigate('/chat');
                
            } catch (error) {
                if(error.status==400){
                    toast.error(error.response.data);
                    return;
                }
                toast.error("Error joining room. Please check Room ID");
                console.log(error);
            }
            
        }

    }


    async function createRoom(){
        if(validateForm()){
            console.log(detail);

            try {
                const response = await createRoomApi(detail.roomId);
                console.log(response);
                toast.success("Room created successfully");

                // join the room 
                setRoomId(detail.roomId);
                setCurrentUser(detail.username);
                setConnected(true);
                navigate('/chat');


                // forwart to chat page



                joinChat();
                
            } catch (error) {
                console.log(error);
                if(error.status==400){
                    toast.error("Room ID already exists. Please choose a different Room ID");
                    return;
                }
                else{
                    toast.error("Error creating room");
                }
                toast.error("Error creating room");
                
            }
            
        }

    }




  return (
    <div className="min-h-screen flex items-center justify-center ">
      <div className="p-8 rounded shadow-md w-full max-w-md bg-gray-900 flex flex-col gap-6">


        <div>
            <img src={chatIcon} alt="Chat Icon" className='w-24 mx-auto' />
        </div>

        <h1 className="text-2xl font-semibold text-center">Join Room or Create Room</h1>


        {/* Name */}
        <div>

        <label htmlFor="name" className='block text-sm font-medium mb-2'>Your Name</label>
        <input
         onChange={handleFormInputChange}
         value={detail.username}
         type="text" 
         id="name" 
         name="username"
         className="w-full p-2 rounded-lg bg-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
         placeholder="Enter your name" />

        </div>

        {/* Room ID */}
         <div>

        <label htmlFor="name" className='block text-sm font-medium mb-2'>Room ID/ New Room ID</label>
        <input 
        type="text" 
        id="roomId"
        onChange={handleFormInputChange}
        value={detail.roomId}
        name="roomId" 
        className="w-full p-2 rounded-lg bg-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-500" 
        placeholder="Enter Room ID" />

        </div>

        {/* Buttons */}
        <div className="px-3 py-2 dark:bg-blue-600 rounded-lg text-center cursor-pointer hover:dark:bg-blue-700 transition">

            <button onClick={joinChat}>Join Room</button>
        </div>

        <div className="px-3 py-2 dark:bg-orange-600 rounded-lg text-center cursor-pointer hover:dark:bg-orange-700 transition">

            <button onClick={createRoom}>Create Room</button>
        </div>

      </div>
    </div>
  )
}

export default JoinCreateChat
