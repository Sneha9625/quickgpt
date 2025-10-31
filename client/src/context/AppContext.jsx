import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { dummyChats, dummyUserData } from "../assets/assets";
import axios from 'axios'
import toast from "react-hot-toast";

// use VITE_SERVER_URL when available, otherwise fall back to local server
axios.defaults.baseURL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000'

const AppContext = createContext()

export const AppContextProvider=({children})=>{

    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    // store token as null when absent (avoid the literal string 'null')
    const [token,setToken] = useState(localStorage.getItem('token') || null)
    const [loadingUser, setLoadingUser] = useState(true)
    const fetchUser = async ()=>{
        try {
         const {data} =  await axios.get('/api/user/data')
         if(data.success){
            setUser(data.user)
         }else{
            toast.error(data.message)
         }
        } catch (error) {
            toast.error(error.message)
        }finally{setLoadingUser(false)}
    }

    const createNewChat = async () => {
        try {
            if(!user) return toast('Login to create a new chat')
                navigate('/')
            await axios.get('/api/chat/create')
            await fetchUsersChats()
        } catch (error) {
            toast.error(error.message)
        }
    }

    const fetchUsersChats = async ()=>{
        try {
            const {data} = await axios.get('/api/chat/get')
            if(data.success){
                setChats(data.chats)
                //if the user has no chats, create one
                if(data.chats.length === 0){
                    await createNewChat()
                    return fetchUsersChats()
                }else{
                    setSelectedChat(data.chats[0])
                }
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    useEffect(()=>{
        if(theme === 'dark'){
            document.documentElement.classList.add('dark')
        }else{
            document.documentElement.classList.remove('dark')
        }
        localStorage.setItem('theme',theme)
    },[theme])

        // keep axios default Authorization header in sync with token
        useEffect(()=>{
            if(token){
                axios.defaults.headers.common.Authorization = `Bearer ${token}`
            }else{
                // remove Authorization header when no token
                delete axios.defaults.headers.common.Authorization
            }
        },[token])

    useEffect(()=>{
        if(user){
            fetchUsersChats()
        }else{
           setChats([])
           setSelectedChat(null)
        }
    },[user])

   useEffect(()=>{
    if(token){
        fetchUser()
    }else{
        setUser(null)
        setLoadingUser(false)
    }
    
   },[token])

    // logout helper: clear token, axios header, user state and localStorage
    const logout = () => {
        setToken(null)
        localStorage.removeItem('token')
        delete axios.defaults.headers.common.Authorization
        setUser(null)
        setChats([])
        setSelectedChat(null)
        navigate('/login')
    }

    const value = {
        navigate,user,setUser,fetchUser,chats,setChats,selectedChat,setSelectedChat,theme,setTheme, createNewChat, loadingUser, fetchUsersChats,token,setToken, axios, logout
    }
    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export const useAppContext = ()=> useContext(AppContext)