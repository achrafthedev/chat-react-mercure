import React, { useState } from "react";
import DisplayNotifications from "./DisplayNotifications";
import { Notification } from "../Discussion/Discussion";
import NavBarButton from "./NavBarButton";

interface DisplayNotificationsButtonProps {
    showNotifications: () => void;
    deleteAllNotifications: () => void;
    notifications: Notification[];
}

const DisplayNotificationsButton: React.FC<DisplayNotificationsButtonProps> = ({showNotifications, notifications, deleteAllNotifications}) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleToggle = () => {
        setIsOpen(!isOpen);
        if (!isOpen) {
            showNotifications();
        }
    };

    return(
        <div className='relative'>
            <div className="flex items-center space-x-2">
                <NavBarButton buttonFunction={handleToggle} buttonName="Notifications"></NavBarButton>
                {notifications.length > 0 && (
                    <span className="bg-red-500 text-white rounded-full px-2 py-0.5 text-xs font-bold animate-pulse">
                        {notifications.length}
                    </span>
                )}
            </div>
            {isOpen && (
                <div className='absolute w-80 right-0 mt-2 z-50 shadow-xl rounded-lg overflow-hidden border border-indigo-900/10'>
                    <DisplayNotifications notifications={notifications} showNotifications={showNotifications} deleteAllNotifications={deleteAllNotifications}></DisplayNotifications>
                </div>
            )}
        </div>
    )
}

export default DisplayNotificationsButton;