import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { PersistGate } from 'redux-persist/integration/react'
import { Provider, useSelector, useDispatch } from 'react-redux'
import { store, persistor } from './redux/store'
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Home from './components/Home/Home';
import Login from './components/Login/Login';
import Signup from './components/Signup/Signup';
import Discussion from './components/Discussion/Discussion';
import { RootState } from './redux/types/rootTypes';
import { setCreateNotification, setNotifications } from './redux/actions/notificationActions';
import './index.css'

const apiUrl = import.meta.env.VITE_REACT_APP_API_URL;

const NotificationListener: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const user = useSelector((state: RootState) => state.user);
    const dispatch = useDispatch();
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token || !user || !user._id) return;

        // Load existing notifications
        fetch(`${apiUrl}/api/notification/get-all-notifications`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        })
        .then((response) => {
            if (!response.ok) {
                throw new Error(response.statusText);
            }
            return response.json();
        })
        .then((data) => {
            if (data.reversedNotifications) {
                dispatch(setNotifications(data.reversedNotifications));
            }
        })
        .catch((err) => console.error("Error fetching notifications:", err));

        // Connect to Mercure EventSource for notifications
        const hubUrl = new URL('http://localhost:3002/.well-known/mercure');
        hubUrl.searchParams.append('topic', `http://localhost:3001/notifications/${user._id}`);

        const eventSource = new EventSource(hubUrl.toString());

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'notification') {
                    dispatch(setCreateNotification(data.notification));
                } else if (data.type === 'clear') {
                    dispatch(setNotifications([]));
                }
            } catch (err) {
                console.error("Failed to parse Mercure notification:", err);
            }
        };

        eventSource.onerror = (err) => {
            console.error("Mercure notifications EventSource error:", err);
        };

        return () => {
            eventSource.close();
        };
    }, [user?._id, token, dispatch]);

    return <>{children}</>;
};

ReactDOM.createRoot(document.getElementById('root')!).render(
    <PersistGate persistor={persistor}>
        <Provider store={store}>
            <NotificationListener>
                <BrowserRouter>
                    <Routes>
                        <Route path="/home" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/" element={<Signup />} />
                        <Route path="/discussion" element={<Discussion/>} />
                    </Routes>
                </BrowserRouter>
            </NotificationListener>
        </Provider>
    </PersistGate>
)
